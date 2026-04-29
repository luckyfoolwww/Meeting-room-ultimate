import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sequelize } from './database/connection';
import meetingRoomRoutes from './routes/meetingRoom';
import reservationRoutes from './routes/reservation';
import userRoutes from './routes/user';
import authRoutes from './routes/auth';
import statisticsRoutes from './routes/statistics';
import { seedData } from './database/seed';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/meeting-rooms', meetingRoomRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/statistics', statisticsRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '会议厅预约管理系统 API 运行正常' });
});

// 初始化数据库连接
sequelize.authenticate()
  .then(() => {
    console.log('数据库连接成功');
    // 同步数据库模型（开发环境）
    // 使用 sync() 不加参数，只创建不存在的表，不修改现有表结构
    // 这样可以避免 alter 导致的索引过多问题
    if (process.env.NODE_ENV === 'development') {
      return sequelize.sync().catch((error: any) => {
        // 如果表已存在且有结构差异，只记录警告，不中断启动
        if (error.name === 'SequelizeDatabaseError' && 
            (error.message.includes('Too many keys') || error.parent?.code === 'ER_TOO_MANY_KEYS')) {
          console.warn('数据库表已存在，跳过结构同步（表结构可能有差异，如需更新请手动迁移）');
          return Promise.resolve();
        }
        throw error;
      });
    }
  })
  .then(() => {
    // 初始化示例数据
    return seedData();
  })
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`服务器运行在 http://0.0.0.0:${PORT}`);
      console.log(`局域网访问地址: http://<您的电脑IP>:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('数据库连接失败:', error);
    process.exit(1);
  });

export default app;

