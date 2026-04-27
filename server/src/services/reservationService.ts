import { Op } from 'sequelize';
import { Reservation, ReservationStatus } from '../models/Reservation';
import { MeetingRoom } from '../models/MeetingRoom';

export interface CheckConflictParams {
  meetingRoomId: number;
  startTime: Date;
  endTime: Date;
  excludeReservationId?: number;
}

/**
 * 检查时间段是否与现有预约冲突
 */
export const checkTimeConflict = async (params: CheckConflictParams): Promise<boolean> => {
  const { meetingRoomId, startTime, endTime, excludeReservationId } = params;

  const where: any = {
    meetingRoomId,
    status: {
      [Op.in]: [ReservationStatus.PENDING, ReservationStatus.APPROVED]
    },
    [Op.or]: [
      {
        // 新预约的开始时间在现有预约的时间段内
        startTime: {
          [Op.between]: [startTime, endTime]
        }
      },
      {
        // 新预约的结束时间在现有预约的时间段内
        endTime: {
          [Op.between]: [startTime, endTime]
        }
      },
      {
        // 新预约完全包含现有预约
        [Op.and]: [
          { startTime: { [Op.gte]: startTime } },
          { endTime: { [Op.lte]: endTime } }
        ]
      }
    ]
  };

  if (excludeReservationId) {
    where.id = {
      [Op.ne]: excludeReservationId
    };
  }

  const conflictingReservation = await Reservation.findOne({ where });

  return !!conflictingReservation;
};

/**
 * 获取会议室在指定日期范围内的所有预约
 */
export const getRoomReservations = async (
  meetingRoomId: number,
  startDate: Date,
  endDate: Date
): Promise<Reservation[]> => {
  return await Reservation.findAll({
    where: {
      meetingRoomId,
      status: {
        [Op.in]: [ReservationStatus.PENDING, ReservationStatus.APPROVED]
      },
      startTime: {
        [Op.gte]: startDate
      },
      endTime: {
        [Op.lte]: endDate
      }
    },
    include: [
      {
        model: require('../models/User').User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['startTime', 'ASC']]
  });
};

/**
 * 验证预约时间是否有效
 */
export const validateReservationTime = (startTime: Date, endTime: Date): { valid: boolean; message?: string } => {
  const now = new Date();
  
  if (startTime < now) {
    return { valid: false, message: '开始时间不能早于当前时间' };
  }

  if (endTime <= startTime) {
    return { valid: false, message: '结束时间必须晚于开始时间' };
  }

  // 限制预约不能超过90天
  const maxDays = 90;
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + maxDays);
  
  if (startTime > maxDate) {
    return { valid: false, message: `预约时间不能超过${maxDays}天` };
  }

  return { valid: true };
};

