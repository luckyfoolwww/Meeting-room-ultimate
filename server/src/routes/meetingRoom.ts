import express from 'express';
import { Op } from 'sequelize';
import { MeetingRoom, RoomStatus } from '../models/MeetingRoom';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

// 获取所有会议室（支持筛选）
router.get('/', async (req, res) => {
  try {
    const { status, minCapacity, location, search } = req.query;
    
    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (minCapacity) {
      where.capacity = {
        [Op.gte]: parseInt(minCapacity as string)
      };
    }
    
    if (location) {
      where.location = {
        [Op.like]: `%${location}%`
      };
    }
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const rooms = await MeetingRoom.findAll({
      where,
      order: [['name', 'ASC']]
    });

    res.json(rooms);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取会议室列表失败' });
  }
});

// 获取单个会议室详情
router.get('/:id', async (req, res) => {
  try {
    const room = await MeetingRoom.findByPk(parseInt(req.params.id));
    
    if (!room) {
      return res.status(404).json({ message: '会议室不存在' });
    }

    res.json(room);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取会议室信息失败' });
  }
});

// 创建会议室（管理员和管理者）
router.post('/', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), async (req, res) => {
  try {
    const { name, capacity, location, facilities, description, status, imageUrl } = req.body;

    if (!name || !capacity || !location) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const room = await MeetingRoom.create({
      name,
      capacity,
      location,
      facilities,
      description,
      status: status || RoomStatus.AVAILABLE,
      imageUrl
    });

    res.status(201).json(room);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '创建会议室失败' });
  }
});

// 更新会议室（管理员和管理者）
router.put('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), async (req, res) => {
  try {
    const room = await MeetingRoom.findByPk(parseInt(req.params.id));
    
    if (!room) {
      return res.status(404).json({ message: '会议室不存在' });
    }

    const { name, capacity, location, facilities, description, status, imageUrl } = req.body;
    await room.update({
      name,
      capacity,
      location,
      facilities,
      description,
      status,
      imageUrl
    });

    res.json(room);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '更新会议室失败' });
  }
});

// 删除会议室（仅管理员）
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const room = await MeetingRoom.findByPk(parseInt(req.params.id));
    
    if (!room) {
      return res.status(404).json({ message: '会议室不存在' });
    }

    await room.destroy();
    res.json({ message: '会议室已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '删除会议室失败' });
  }
});

export default router;

