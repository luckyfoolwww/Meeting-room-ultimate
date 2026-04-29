import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';
import { User } from './User';
import { MeetingRoom } from './MeetingRoom';

export enum ReservationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed'
}

interface ReservationAttributes {
  id: number;
  userId: number;
  meetingRoomId: number;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  status: ReservationStatus;
  approverId?: number;
  approvalComment?: string;
  approvedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ReservationCreationAttributes extends Optional<ReservationAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status'> {}

export class Reservation extends Model<ReservationAttributes, ReservationCreationAttributes> implements ReservationAttributes {
  public id!: number;
  public userId!: number;
  public meetingRoomId!: number;
  public title!: string;
  public description?: string;
  public startTime!: Date;
  public endTime!: Date;
  public status!: ReservationStatus;
  public approverId?: number;
  public approvalComment?: string;
  public approvedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // 关联属性
  public user?: User;
  public approver?: User;
  public meetingRoom?: MeetingRoom;
}

Reservation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    meetingRoomId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'meeting_rooms',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false
    },
      endTime: {
        type: DataTypes.DATE,
        allowNull: false
      },
    status: {
      type: DataTypes.ENUM(...Object.values(ReservationStatus)),
      allowNull: false,
      defaultValue: ReservationStatus.PENDING
    },
    approverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approvalComment: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'reservations',
    indexes: [
      {
        fields: ['meetingRoomId', 'startTime', 'endTime']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['status']
      }
    ]
  }
);

// 关联关系
Reservation.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Reservation.belongsTo(User, { foreignKey: 'approverId', as: 'approver' });
Reservation.belongsTo(MeetingRoom, { foreignKey: 'meetingRoomId', as: 'meetingRoom' });
User.hasMany(Reservation, { foreignKey: 'userId', as: 'reservations' });
MeetingRoom.hasMany(Reservation, { foreignKey: 'meetingRoomId', as: 'reservations' });

