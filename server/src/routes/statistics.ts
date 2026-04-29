import express from 'express';
import { Reservation } from '../models/Reservation';
import { MeetingRoom } from '../models/MeetingRoom';
import { User } from '../models/User';
import { Op, literal } from 'sequelize';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// 获取分析报告
router.get('/report', authenticate, async (req: AuthRequest, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: '请提供开始日期和结束日期' });
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    // 获取时间段内的所有预约
    const reservations = await Reservation.findAll({
      where: {
        startTime: {
          [Op.gte]: start,
          [Op.lte]: end
        }
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'department']
        },
        {
          model: MeetingRoom,
          as: 'meetingRoom',
          attributes: ['id', 'name', 'location', 'capacity']
        }
      ]
    });

    // 按部门统计
    const departmentStats = new Map<string, number>();
    reservations.forEach(reservation => {
      const dept = reservation.user?.department || '未知部门';
      departmentStats.set(dept, (departmentStats.get(dept) || 0) + 1);
    });

    // 按时间段统计（按小时）
    const hourlyStats = new Array(24).fill(0);
    reservations.forEach(reservation => {
      const startHour = new Date(reservation.startTime).getHours();
      const endHour = new Date(reservation.endTime).getHours();
      for (let h = startHour; h <= endHour && h < 24; h++) {
        hourlyStats[h]++;
      }
    });

    // 按会议室统计
    const roomStats = new Map<number, { name: string; count: number; totalDuration: number }>();
    reservations.forEach(reservation => {
      const roomId = reservation.meetingRoomId;
      const duration = new Date(reservation.endTime).getTime() - new Date(reservation.startTime).getTime();
      const hours = duration / (1000 * 60 * 60);

      if (roomStats.has(roomId)) {
        const stat = roomStats.get(roomId)!;
        stat.count++;
        stat.totalDuration += hours;
      } else {
        roomStats.set(roomId, {
          name: reservation.meetingRoom?.name || '未知会议室',
          count: 1,
          totalDuration: hours
        });
      }
    });

    // 按星期统计
    const weekdayStats = new Array(7).fill(0);
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    reservations.forEach(reservation => {
      const day = new Date(reservation.startTime).getDay();
      weekdayStats[day]++;
    });

    // 计算平均时长
    const totalDuration = reservations.reduce((sum, r) => {
      return sum + (new Date(r.endTime).getTime() - new Date(r.startTime).getTime());
    }, 0);
    const avgDuration = reservations.length > 0 ? totalDuration / reservations.length / (1000 * 60 * 60) : 0;

    res.json({
      summary: {
        total: reservations.length,
        avgDuration: avgDuration.toFixed(2),
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0]
      },
      byDepartment: Array.from(departmentStats.entries()).map(([dept, count]) => ({
        department: dept,
        count
      })),
      byHour: hourlyStats.map((count, hour) => ({
        hour: `${hour}:00`,
        count
      })),
      byRoom: Array.from(roomStats.values()).map(stat => ({
        ...stat,
        avgDuration: (stat.totalDuration / stat.count).toFixed(2)
      })),
      byWeekday: weekdayStats.map((count, day) => ({
        day: weekdays[day],
        count
      }))
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取分析报告失败' });
  }
});

// 获取统计数据
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const isAdmin = req.user?.role === 'admin' || req.user?.role === 'manager';

    // 获取会议室总数和使用率
    const totalRooms = await MeetingRoom.count();
    const availableRooms = await MeetingRoom.count({ where: { status: 'available' } });
    const maintenanceRooms = await MeetingRoom.count({ where: { status: 'maintenance' } });

    // 获取预约统计
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    const todayReservations = await Reservation.count({
      where: {
        startTime: {
          [Op.gte]: todayStart,
          [Op.lt]: todayEnd
        }
      }
    });

    // 获取预约状态分布
    const statusStats = await Reservation.findAll({
      attributes: [
        'status',
        [literal('COUNT(*)'), 'count']
      ],
      group: ['status'],
      raw: true
    });

    // 获取会议室使用排行
    const roomUsageStats = await Reservation.findAll({
      attributes: [
        'meetingRoomId',
        [literal('COUNT(*)'), 'count']
      ],
      group: ['meetingRoomId'],
      order: [[literal('count'), 'DESC']],
      limit: 10,
      raw: true
    });

    // 获取会议室详情
    const roomIds = roomUsageStats.map((stat: any) => stat.meetingRoomId);
    const rooms = await MeetingRoom.findAll({
      where: { id: { [Op.in]: roomIds } },
      attributes: ['id', 'name', 'location']
    });

    // 组合会议室使用数据
    const roomUsage = roomUsageStats.map((stat: any) => {
      const room = rooms.find(r => r.id === stat.meetingRoomId);
      return {
        roomId: stat.meetingRoomId,
        roomName: room?.name || '未知会议室',
        location: room?.location || '',
        count: parseInt(stat.count)
      };
    });

    // 获取最近7天的预约趋势
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

      const count = await Reservation.count({
        where: {
          startTime: {
            [Op.gte]: dayStart,
            [Op.lt]: dayEnd
          }
        }
      });

      last7Days.push({
        date: dayStart.toISOString().split('T')[0],
        count
      });
    }

    // 获取最近预约动态（最近10条）
    const recentReservations = await Reservation.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name']
        },
        {
          model: MeetingRoom,
          as: 'meetingRoom',
          attributes: ['id', 'name']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    res.json({
      roomStats: {
        total: totalRooms,
        available: availableRooms,
        maintenance: maintenanceRooms,
        usageRate: totalRooms > 0 ? ((totalRooms - maintenanceRooms) / totalRooms * 100).toFixed(2) : 0
      },
      reservationStats: {
        today: todayReservations,
        statusDistribution: statusStats
      },
      roomUsage,
      trend: last7Days,
      recentReservations
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取统计数据失败' });
  }
});

export default router;
