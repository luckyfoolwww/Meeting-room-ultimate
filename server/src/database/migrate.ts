import { sequelize } from './connection';
import { seedData } from './seed';

async function migrate() {
  try {
    console.log('开始数据库迁移...');
    
    // 同步所有模型（只创建不存在的表）
    // 注意：如果需要修改现有表结构，请使用 force: true（会删除并重建表，数据会丢失）
    await sequelize.sync().catch((error: any) => {
      if (error.name === 'SequelizeDatabaseError' && 
          (error.message.includes('Too many keys') || error.parent?.code === 'ER_TOO_MANY_KEYS')) {
        console.warn('警告：表已存在且有过多索引，无法使用 alter 模式。');
        console.warn('如需重新创建表，请使用 force: true（注意：会删除所有数据）');
        throw new Error('表结构同步失败，请手动处理或使用 force 模式（会丢失数据）');
      }
      throw error;
    });
    
    console.log('数据库迁移完成！');
    
    // 初始化示例数据
    await seedData();
    
    process.exit(0);
  } catch (error) {
    console.error('数据库迁移失败:', error);
    process.exit(1);
  }
}

migrate();

