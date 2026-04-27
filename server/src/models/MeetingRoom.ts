import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection';

export enum RoomStatus {
  AVAILABLE = 'available',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable'
}

interface MeetingRoomAttributes {
  id: number;
  name: string;
  capacity: number;
  location: string;
  facilities?: string;
  description?: string;
  status: RoomStatus;
  imageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface MeetingRoomCreationAttributes extends Optional<MeetingRoomAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

/**
 * 会议室类，继承自Model并实现MeetingRoomAttributes接口
 * 用于定义会议室数据模型的属性和方法
 */
export class MeetingRoom extends Model<MeetingRoomAttributes, MeetingRoomCreationAttributes> implements MeetingRoomAttributes {
  public id!: number;           // 会议室ID，主键，自增
  public name!: string;         // 会议室名称，必填
  public capacity!: number;     // 会议室容量，必填
  public location!: string;     // 会议室位置，必填
  public facilities?: string;  // 会议室设施，选填
  public description?: string;  // 会议室描述，选填
  public status!: RoomStatus;   // 会议室状态，必填
  public imageUrl?: string;    // 会议室图片URL，选填
  public readonly createdAt!: Date;  // 创建时间，只读
  public readonly updatedAt!: Date;  // 更新时间，只读
}

MeetingRoom.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    location: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    facilities: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...Object.values(RoomStatus)),
      allowNull: false,
      defaultValue: RoomStatus.AVAILABLE
    },
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'meeting_rooms'
  }
);

