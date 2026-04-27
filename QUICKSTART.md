# 快速开始指南

## 第一步：安装依赖

```bash
# 在项目根目录运行
npm run install:all
```

或者分别安装：

```bash
npm install
cd server && npm install
cd ../client && npm install
```

## 第二步：配置数据库

1. 确保MySQL服务正在运行
2. 创建数据库：

```sql
CREATE DATABASE meeting_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 第三步：配置环境变量

1. 复制环境变量文件：

```bash
cd server
cp .env.example .env
```

2. 编辑 `server/.env` 文件，填写数据库信息：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=JINYONGFENG666
DB_NAME=meeting_system
```

3. （可选）配置邮件服务（用于发送预约通知）：

```env
EMAIL_HOST=smtp.qq.com
EMAIL_PORT=587
EMAIL_USER=你的邮箱@qq.com
EMAIL_PASS=你的邮箱授权码
EMAIL_FROM=你的邮箱@qq.com
```

> **注意**：QQ邮箱需要开启SMTP服务并获取授权码。如果暂时不配置邮件服务，系统仍可正常运行，但不会发送邮件通知。

## 第四步：启动项目

### 方式一：同时运行前后端（推荐）

在项目根目录运行：

```bash
npm run dev
```

### 方式二：分别运行

**终端1 - 启动后端：**

```bash
cd server
npm run dev
```

后端将在 `http://localhost:3001` 运行

**终端2 - 启动前端：**

```bash
cd client
npm start
```

前端将在 `http://localhost:3000` 运行

## 第五步：访问应用

1. 打开浏览器访问 `http://localhost:3000`
2. 首次使用请注册账号（默认角色为普通用户）
3. 系统会在首次启动时自动创建数据库表结构

## 创建管理员账户

如果需要创建管理员账户，可以通过以下方式：

### 方式一：使用数据库迁移脚本（推荐）

```bash
cd server
npm run db:migrate
```

这将创建一个默认管理员账户：
- 用户名：`admin123`
- 密码：`123456`

**请在生产环境中立即修改密码！**

### 方式二：手动在数据库中创建

```sql
USE meeting_system;

INSERT INTO users (username, email, password, name, role, createdAt, updatedAt)
VALUES ('admin', 'admin@example.com', '$2a$10$加密后的密码', '管理员', 'admin', NOW(), NOW());
```

密码需要使用bcrypt加密。

## 测试账户

首次启动后，可以通过注册功能创建测试账户，或使用数据库迁移脚本创建管理员账户。

## 常见问题

### 1. 数据库连接失败

- 检查MySQL服务是否运行
- 检查 `.env` 文件中的数据库配置是否正确
- 确认数据库已创建

### 2. 端口被占用

- 后端默认端口：3001（可在 `.env` 中修改 `PORT`）
- 前端默认端口：3000（可在 `client/package.json` 中修改）

### 3. 邮件发送失败

- 检查邮件配置是否正确
- QQ邮箱需要开启SMTP服务并使用授权码
- 如果不需要邮件功能，可以不配置，系统仍可正常运行

### 4. 依赖安装失败

- 确保使用Node.js 16或更高版本
- 尝试清除缓存：`npm cache clean --force`
- 删除 `node_modules` 和 `package-lock.json` 后重新安装

## 下一步

- 查看 [README.md](./README.md) 了解详细功能说明
- 查看 API 文档了解接口详情
- 根据需要修改配置和定制功能

