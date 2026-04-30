import express from 'express';
import { User } from '../models/User';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

// 获取所有用户（管理员和管理者）
router.get('/', authenticate, authorize(UserRole.ADMIN, UserRole.MANAGER), async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取用户列表失败' });
  }
});

// 获取单个用户信息
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // 用户只能查看自己的信息，管理员和管理者可以查看所有
    if (req.user!.role !== UserRole.ADMIN && req.user!.role !== UserRole.MANAGER && req.user!.id !== userId) {
      return res.status(403).json({ message: '无权访问该用户信息' });
    }

    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取用户信息失败' });
  }
});

// 更新用户信息
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    const targetUser = await User.findByPk(userId);

    if (!targetUser) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 用户只能更新自己的信息
    if (req.user!.id === userId) {
      const { name, department, phone, email } = req.body;
      await targetUser.update({ name, department, phone, email });
      return res.json(targetUser.toJSON());
    }

    // 管理员可以更新所有用户
    if (req.user!.role === UserRole.ADMIN) {
      const { name, department, phone, email, role } = req.body;
      await targetUser.update({ name, department, phone, email, role });
      return res.json(targetUser.toJSON());
    }

    // 管理者不能更新其他管理员或管理者
    if (req.user!.role === UserRole.MANAGER) {
      if (targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.MANAGER) {
        return res.status(403).json({ message: '无权修改该用户信息' });
      }
      const { name, department, phone, email } = req.body;
      await targetUser.update({ name, department, phone, email });
      return res.json(targetUser.toJSON());
    }

    return res.status(403).json({ message: '无权修改该用户信息' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '更新用户信息失败' });
  }
});

// 删除用户（仅管理员）
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 先删除该用户的所有预约记录
    const { Reservation } = await import('../models/Reservation');
    await Reservation.destroy({
      where: {
        userId: userId
      }
    });

    await user.destroy();
    res.json({ message: '用户已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '删除用户失败' });
  }
});

export default router;

