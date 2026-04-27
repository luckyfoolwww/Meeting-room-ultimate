import express from 'express';
import { Op } from 'sequelize';
import dayjs from 'dayjs';
import { Reservation, ReservationStatus } from '../models/Reservation';
import { MeetingRoom, RoomStatus } from '../models/MeetingRoom';
import { User } from '../models/User';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';
import { checkTimeConflict, validateReservationTime, getRoomReservations } from '../services/reservationService';
import { sendReservationConfirmationEmail, sendReservationApprovalEmail } from '../services/emailService';

const router = express.Router();

// 获取所有预约（支持筛选）
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { status, meetingRoomId, userId, startDate, endDate } = req.query;
    const user = req.user!;

    const where: any = {};

    // 普通用户只能查看自己的预约，管理员和管理者可以查看所有
    if (user.role === UserRole.USER) {
      where.userId = user.id;
    } else if (userId) {
      where.userId = parseInt(userId as string);
    }

    if (status) {
      where.status = status;
    }

    if (meetingRoomId) {
      where.meetingRoomId = parseInt(meetingRoomId as string);
    }

    if (startDate && endDate) {
      where.startTime = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
    }

    const reservations = await Reservation.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'department']
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: MeetingRoom,
          as: 'meetingRoom',
          attributes: ['id', 'name', 'location', 'capacity']
        }
      ],
      order: [['startTime', 'DESC']]
    });

    res.json(reservations);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取预约列表失败' });
  }
});

// 获取预约日历数据（按日期分组）
router.get('/calendar', async (req, res) => {
  try {
    const { meetingRoomId, startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: '请提供开始日期和结束日期' });
    }

    const start = dayjs(startDate as string).startOf('day').toDate();
    const end = dayjs(endDate as string).endOf('day').toDate();

    const where: any = {
      status: {
        [Op.in]: [ReservationStatus.PENDING, ReservationStatus.APPROVED]
      },
      startTime: {
        [Op.lte]: end
      },
      endTime: {
        [Op.gte]: start
      }
    };

    if (meetingRoomId) {
      where.meetingRoomId = parseInt(meetingRoomId as string);
    }

    const reservations = await Reservation.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: MeetingRoom,
          as: 'meetingRoom',
          attributes: ['id', 'name', 'location']
        }
      ],
      order: [['startTime', 'ASC']]
    });

    res.json(reservations);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取日历数据失败' });
  }
});

// 获取指定会议室的可用时间段
router.get('/available-slots/:meetingRoomId', async (req, res) => {
  try {
    const { date } = req.query;
    const meetingRoomId = parseInt(req.params.meetingRoomId);

    if (!date) {
      return res.status(400).json({ message: '请提供日期' });
    }

    const selectedDate = dayjs(date as string);
    const startOfDay = selectedDate.startOf('day').toDate();
    const endOfDay = selectedDate.endOf('day').toDate();

    // 获取该日期所有已批准的预约
    const reservations = await Reservation.findAll({
      where: {
        meetingRoomId,
        status: ReservationStatus.APPROVED,
        startTime: {
          [Op.lte]: endOfDay
        },
        endTime: {
          [Op.gte]: startOfDay
        }
      },
      order: [['startTime', 'ASC']]
    });

    // 生成时间段（每30分钟一个时间段，从8:00到22:00）
    const timeSlots: Array<{ start: Date; end: Date; available: boolean }> = [];
    const slotDuration = 30; // 分钟

    for (let hour = 8; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const start = selectedDate.hour(hour).minute(minute).second(0).millisecond(0).toDate();
        const end = selectedDate.hour(hour).minute(minute + slotDuration).second(0).millisecond(0).toDate();

        // 检查是否与现有预约冲突
        const isConflict = reservations.some(r => {
          return (start < r.endTime && end > r.startTime);
        });

        timeSlots.push({
          start,
          end,
          available: !isConflict
        });
      }
    }

    res.json(timeSlots);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取可用时间段失败' });
  }
});

// 创建预约
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { meetingRoomId, title, description, startTime, endTime } = req.body;
    const userId = req.user!.id;

    if (!meetingRoomId || !title || !startTime || !endTime) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // 验证时间
    const timeValidation = validateReservationTime(start, end);
    if (!timeValidation.valid) {
      return res.status(400).json({ message: timeValidation.message });
    }

    if (end <= start) {
      return res.status(400).json({ message: '结束时间必须晚于开始时间' });
    }

    // 检查会议室是否存在且可用
    const meetingRoom = await MeetingRoom.findByPk(meetingRoomId);
    if (!meetingRoom) {
      return res.status(404).json({ message: '会议室不存在' });
    }

    if (meetingRoom.status !== RoomStatus.AVAILABLE) {
      return res.status(400).json({ message: '该会议室当前不可用' });
    }

    // 检查时间冲突
    const hasConflict = await checkTimeConflict({
      meetingRoomId,
      startTime: start,
      endTime: end
    });

    if (hasConflict) {
      return res.status(400).json({ message: '该时间段已被预约，请选择其他时间' });
    }

    // 创建预约
    // 如果不需要审批流程，直接设置为已批准；否则为待审批
    const needsApproval = req.user!.role === UserRole.USER;
    const status = needsApproval ? ReservationStatus.PENDING : ReservationStatus.APPROVED;

    const reservation = await Reservation.create({
      userId,
      meetingRoomId,
      title,
      description,
      startTime: start,
      endTime: end,
      status
    });

    // 加载关联数据
    await reservation.reload({
      include: [
        { model: User, as: 'user' },
        { model: MeetingRoom, as: 'meetingRoom' }
      ]
    });

    // 发送邮件通知
    try {
      if (status === ReservationStatus.APPROVED) {
        await sendReservationConfirmationEmail({
          user: req.user!,
          meetingRoomName: meetingRoom.name,
          title,
          startTime: start,
          endTime: end,
          description
        });
      }
    } catch (emailError) {
      console.error('发送邮件失败，但预约已创建:', emailError);
    }

    res.status(201).json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '创建预约失败' });
  }
});

// 获取单个预约详情
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const reservation = await Reservation.findByPk(parseInt(req.params.id), {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'department']
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'name'],
          required: false
        },
        {
          model: MeetingRoom,
          as: 'meetingRoom'
        }
      ]
    });

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    // 权限检查：用户只能查看自己的预约
    if (req.user!.role === UserRole.USER && reservation.userId !== req.user!.id) {
      return res.status(403).json({ message: '无权查看该预约' });
    }

    res.json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取预约详情失败' });
  }
});

// 更新预约
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const reservation = await Reservation.findByPk(parseInt(req.params.id));

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    // 权限检查：用户只能修改自己的待审批或已批准的预约
    if (req.user!.role === UserRole.USER && reservation.userId !== req.user!.id) {
      return res.status(403).json({ message: '无权修改该预约' });
    }

    // 已拒绝或已完成的预约不能修改
    if (reservation.status === ReservationStatus.REJECTED || 
        reservation.status === ReservationStatus.COMPLETED) {
      return res.status(400).json({ message: '该预约状态不允许修改' });
    }

    const { title, description, startTime, endTime } = req.body;

    const start = startTime ? new Date(startTime) : reservation.startTime;
    const end = endTime ? new Date(endTime) : reservation.endTime;

    // 如果修改了时间，需要验证和检查冲突
    if (startTime || endTime) {
      const timeValidation = validateReservationTime(start, end);
      if (!timeValidation.valid) {
        return res.status(400).json({ message: timeValidation.message });
      }

      if (end <= start) {
        return res.status(400).json({ message: '结束时间必须晚于开始时间' });
      }

      const hasConflict = await checkTimeConflict({
        meetingRoomId: reservation.meetingRoomId,
        startTime: start,
        endTime: end,
        excludeReservationId: reservation.id
      });

      if (hasConflict) {
        return res.status(400).json({ message: '该时间段已被预约，请选择其他时间' });
      }
    }

    await reservation.update({
      title: title || reservation.title,
      description: description !== undefined ? description : reservation.description,
      startTime: start,
      endTime: end,
      status: ReservationStatus.PENDING // 修改后重新进入待审批状态（如果需要审批）
    });

    await reservation.reload({
      include: [
        { model: User, as: 'user' },
        { model: MeetingRoom, as: 'meetingRoom' }
      ]
    });

    res.json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '更新预约失败' });
  }
});

// 审批预约（管理员和管理者）
router.patch('/:id/approve', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), async (req: AuthRequest, res) => {
  try {
    const { approved, comment } = req.body;
    const reservation = await Reservation.findByPk(parseInt(req.params.id), {
      include: [
        { model: User, as: 'user' },
        { model: MeetingRoom, as: 'meetingRoom' }
      ]
    });

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    if (reservation.status !== ReservationStatus.PENDING) {
      return res.status(400).json({ message: '该预约不需要审批或已审批' });
    }

    const newStatus = approved ? ReservationStatus.APPROVED : ReservationStatus.REJECTED;

    // 如果批准，再次检查时间冲突
    if (approved) {
      const hasConflict = await checkTimeConflict({
        meetingRoomId: reservation.meetingRoomId,
        startTime: reservation.startTime,
        endTime: reservation.endTime,
        excludeReservationId: reservation.id
      });

      if (hasConflict) {
        return res.status(400).json({ message: '该时间段已被预约，无法批准' });
      }
    }

    const updateData: any = {
      status: newStatus,
      approverId: req.user!.id,
      approvalComment: comment
    };
    
    if (approved) {
      updateData.approvedAt = new Date();
    }

    await reservation.update(updateData);

    await reservation.reload({
      include: [
        { model: User, as: 'user' },
        { model: MeetingRoom, as: 'meetingRoom' },
        { model: User, as: 'approver' }
      ]
    });

    // 发送邮件通知
    try {
      const reservationData = reservation.get({ plain: true }) as any;
      await sendReservationApprovalEmail(
        {
          user: reservationData.user,
          meetingRoomName: reservationData.meetingRoom.name,
          title: reservation.title,
          startTime: reservation.startTime,
          endTime: reservation.endTime,
          description: reservation.description
        },
        approved,
        comment
      );
    } catch (emailError) {
      console.error('发送邮件失败:', emailError);
    }

    res.json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '审批预约失败' });
  }
});

// 取消预约
router.patch('/:id/cancel', authenticate, async (req: AuthRequest, res) => {
  try {
    const reservation = await Reservation.findByPk(parseInt(req.params.id));

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    // 用户只能取消自己的预约
    if (req.user!.role === UserRole.USER && reservation.userId !== req.user!.id) {
      return res.status(403).json({ message: '无权取消该预约' });
    }

    if (reservation.status === ReservationStatus.CANCELLED) {
      return res.status(400).json({ message: '该预约已取消' });
    }

    if (reservation.status === ReservationStatus.COMPLETED) {
      return res.status(400).json({ message: '已完成的预约不能取消' });
    }

    await reservation.update({
      status: ReservationStatus.CANCELLED
    });

    res.json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '取消预约失败' });
  }
});

// 删除预约（仅管理员）
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(parseInt(req.params.id));

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    await reservation.destroy();
    res.json({ message: '预约已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '删除预约失败' });
  }
});

export default router;

