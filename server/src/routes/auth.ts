import express from 'express';
import { Op } from 'sequelize';
import { User, UserRole } from '../models/User';
import jwt, { SignOptions } from 'jsonwebtoken';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, name, department, phone } = req.body;

    if (!username || !email || !password || !name) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    // 检查用户是否已存在
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email }]
      } as any
    });

    if (existingUser) {
      return res.status(400).json({ message: '用户名或邮箱已存在' });
    }

    const user = await User.create({
      username,
      email,
      password,
      name,
      department,
      phone,
      role: UserRole.USER
    });

    const jwtSecret: string = process.env.JWT_SECRET || 'secret';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as string;
    const token = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn } as SignOptions
    );

    res.status(201).json({
      message: '注册成功',
      token,
      user: user.toJSON()
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '注册失败' });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: '请提供用户名和密码' });
    }

    const user = await User.findOne({
      where: { username }
    });

    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const jwtSecret: string = process.env.JWT_SECRET || 'secret';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as string;
    const token = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn } as SignOptions
    );

    res.json({
      message: '登录成功',
      token,
      user: user.toJSON()
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '登录失败' });
  }
});

// 获取当前用户信息
router.get('/me', authenticate, async (req: any, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    res.json(user?.toJSON());
  } catch (error: any) {
    res.status(500).json({ message: error.message || '获取用户信息失败' });
  }
});

// 修改密码
router.put('/change-password', authenticate, async (req: any, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: '请提供当前密码和新密码' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: '新密码长度不能少于6位' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 验证当前密码
    const isValidPassword = await user.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(401).json({ message: '当前密码错误' });
    }

    // 更新密码
    await user.update({ password: newPassword });

    res.json({ message: '密码修改成功' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '修改密码失败' });
  }
});

// 重置密码（通过用户名）
router.post('/reset-password', async (req, res) => {
  try {
    const { username, newPassword } = req.body;

    if (!username || !newPassword) {
      return res.status(400).json({ message: '请提供用户名和新密码' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: '新密码长度不能少于6位' });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 更新密码
    await user.update({ password: newPassword });

    res.json({ message: '密码重置成功' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || '重置密码失败' });
  }
});

export default router;

