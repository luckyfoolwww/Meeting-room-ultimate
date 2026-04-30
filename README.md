# 智能化会议厅预约与管理系统

一个功能完整的会议厅预约与管理系统，支持会议室管理、预约申请、审批流程、日历视图和邮件通知等功能。

## 功能特性

### 核心功能
- ✅ **会议室管理**：支持会议室的增删改查和状态管理（可用、维修中、不可用）
- ✅ **智能预约**：用户可按日期、时间、容量等条件查询会议室并预约
- ✅ **审批流程**：支持预约审批流程（管理员和管理者可审批）
- ✅ **冲突检测**：自动检测时间段冲突，避免重复预约
- ✅ **日历视图**：通过可视化日历视图展示会议室的预约情况
- ✅ **邮件通知**：预约成功和审批结果自动发送邮件提醒
- ✅ **权限管理**：基于角色的权限控制（管理员、管理者、普通用户）
- ✅ **用户管理**：用户注册、登录、个人信息管理，管理员和管理者可查看和管理用户
- ✅ **部门管理**：支持用户填写部门信息，可按部门统计预约情况

### 特色功能
- 📊 **数据统计看板**：实时展示会议室使用情况、预约趋势、状态分布等数据
- 📱 **移动端响应式**：所有页面支持移动端访问，自动适配不同屏幕尺寸
  - 响应式布局设计，自动适配手机、平板和桌面设备
  - 移动端优化的交互体验，包括抽屉式菜单、触摸友好的按钮
  - 自适应的图表和表格显示
- 📈 **预约分析报告**：多维度数据分析，支持导出CSV和打印功能
  - 按部门统计预约情况
  - 按时段、星期、会议室等多维度分析

## 技术栈

### 后端
- **Node.js** + **Express** + **TypeScript**
- **MySQL** + **Sequelize ORM**
- **JWT** 身份认证
- **Nodemailer** 邮件服务
- **Bcrypt** 密码加密

### 前端
- **React** + **TypeScript**
- **Ant Design** UI组件库
- **React Router** 路由管理
- **Axios** HTTP客户端
- **Day.js** 日期处理
- **Recharts** 数据可视化图表

## 项目结构

```
huiyi/
├── server/                 # 后端代码
│   ├── src/
│   │   ├── database/      # 数据库配置
│   │   ├── models/        # 数据模型
│   │   ├── routes/        # API路由
│   │   ├── middleware/    # 中间件（认证、授权）
│   │   ├── services/      # 业务服务（邮件、预约冲突检测等）
│   │   └── index.ts       # 入口文件
│   ├── package.json
│   └── tsconfig.json
├── client/                 # 前端代码
│   ├── src/
│   │   ├── components/    # 公共组件
│   │   ├── contexts/      # React Context（认证状态）
│   │   ├── pages/         # 页面组件
│   │   ├── App.tsx        # 主应用组件
│   │   └── index.tsx      # 入口文件
│   ├── public/
│   ├── package.json
│   └── tsconfig.json
├── package.json            # 根目录配置（用于同时运行前后端）
└── README.md
```

## 安装和运行

### 前置要求

- Node.js (v16+)
- MySQL (v5.7+)
- npm 或 yarn

### 1. 安装依赖

```bash
# 安装所有依赖（根目录、后端、前端）
npm run install:all
```

或者分别安装：

```bash
# 安装根目录依赖
npm install

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install

# 安装图表库
npm install recharts
```

### 2. 配置数据库

创建 MySQL 数据库：

```sql
CREATE DATABASE meeting_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 配置环境变量

复制后端环境变量示例文件并修改：

```bash
cd server
cp .env.example .env
```

编辑 `server/.env` 文件，配置数据库连接、JWT密钥和邮件服务：

```env
# 服务器配置
PORT=3001
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=JINYONGFENG666
DB_NAME=meeting_system

# JWT配置
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# 邮件配置（以QQ邮箱为例）
EMAIL_HOST=smtp.qq.com
EMAIL_PORT=587
EMAIL_USER=your_email@qq.com
EMAIL_PASS=your_email_password  # QQ邮箱需要使用授权码
EMAIL_FROM=your_email@qq.com
```

### 4. 运行项目

**运行后端：**

```bash
cd server
npm run dev
```

后端服务将运行在 `http://localhost:3001`

**运行前端：**

```bash
cd client
npm run dev
```

前端应用将运行在 `http://localhost:3000`

### 5. 访问应用

**本地访问：**

打开浏览器访问 `http://localhost:3000`

**移动端访问（局域网）：**

1. 确保电脑和手机连接到同一个WiFi网络
2. 获取电脑的局域网IP地址：
   - Windows: 打开命令提示符，输入 `ipconfig`，查看IPv4地址（如192.168.1.100）
   - Mac/Linux: 打开终端，输入 `ifconfig` 或 `ip addr`
3. 在手机浏览器中输入：`http://[电脑IP]:3000`（如 http://192.168.1.100:3000）

**首次启动说明：**

系统首次启动时会自动：
- 创建数据库表结构
- 创建默认管理员账户（如果不存在）
- 初始化示例会议室数据（8个示例会议室）

**默认管理员账户：**
- 用户名：`admin`
- 密码：`123456`

**默认管理者账户：**
- 用户名：`manager`
- 密码：`123456`

> ⚠️ **安全提示**：首次登录后请立即修改默认账户密码！

也可以注册新账号使用，注册的账号默认角色为普通用户。

## API 文档

### 认证相关

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 用户相关

- `GET /api/users` - 获取用户列表（管理员/管理者）
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息
- `DELETE /api/users/:id` - 删除用户（管理员）

### 会议室相关

- `GET /api/meeting-rooms` - 获取会议室列表（支持筛选）
- `GET /api/meeting-rooms/:id` - 获取会议室详情
- `POST /api/meeting-rooms` - 创建会议室（管理员/管理者）
- `PUT /api/meeting-rooms/:id` - 更新会议室（管理员/管理者）
- `DELETE /api/meeting-rooms/:id` - 删除会议室（管理员）

### 预约相关

- `GET /api/reservations` - 获取预约列表（支持筛选）
- `GET /api/reservations/calendar` - 获取日历视图数据
- `GET /api/reservations/available-slots/:meetingRoomId` - 获取可用时间段
- `POST /api/reservations` - 创建预约
- `GET /api/reservations/:id` - 获取预约详情
- `PUT /api/reservations/:id` - 更新预约
- `PATCH /api/reservations/:id/approve` - 审批预约（管理员/管理者）
- `PATCH /api/reservations/:id/cancel` - 取消预约
- `DELETE /api/reservations/:id` - 删除预约（管理员）

### 统计相关

- `GET /api/statistics` - 获取统计数据（会议室统计、预约统计、使用趋势等）
- `GET /api/statistics/report?startDate=xxx&endDate=xxx` - 获取预约分析报告
  - 按时段统计
  - 按星期统计
  - 按会议室统计
  - 支持导出CSV

## 用户角色说明

### 管理员 (admin)
拥有所有权限，可以管理用户、会议室和所有预约
- 默认账户：`admin` / `123456`（首次启动自动创建）
- 权限列表：
  - ✅ 查看所有用户列表
  - ✅ 查看任意用户信息
  - ✅ 更新任意用户信息（包括角色）
  - ✅ 删除用户
  - ✅ 创建/更新/删除会议室
  - ✅ 审批预约
  - ✅ 删除预约
  - ✅ 创建预约（直接批准）

### 管理者 (manager)
可以管理会议室和审批预约，但不能管理其他管理员和管理者
- 默认账户：`manager` / `123456`（首次启动自动创建）
- 权限列表：
  - ✅ 查看所有用户列表
  - ✅ 查看任意用户信息
  - ✅ 更新普通用户信息（不能修改其他管理员或管理者）
  - ❌ 删除用户
  - ✅ 创建/更新会议室
  - ❌ 删除会议室
  - ✅ 审批预约
  - ❌ 删除预约
  - ✅ 创建预约（直接批准）

### 普通用户 (user)
可以查看会议室、创建预约、管理自己的预约
- 新注册的账户默认角色为普通用户
- 权限列表：
  - ❌ 查看所有用户列表
  - ✅ 查看自己的用户信息
  - ✅ 更新自己的用户信息
  - ❌ 删除用户
  - ❌ 创建/更新/删除会议室
  - ❌ 审批预约
  - ✅ 创建预约（需审批）
  - ✅ 取消自己的预约

## 邮件配置说明

系统使用 Nodemailer 发送邮件通知。以QQ邮箱为例：

1. 登录QQ邮箱，进入设置 → 账户
2. 开启SMTP服务，获取授权码
3. 在 `.env` 文件中配置：
   - `EMAIL_HOST=smtp.qq.com`
   - `EMAIL_PORT=587`
   - `EMAIL_USER=你的QQ邮箱`
   - `EMAIL_PASS=你的授权码`

其他邮箱服务商的配置请参考 Nodemailer 文档。

## 开发说明

### 数据库同步与初始化

在开发环境中，系统启动时会自动同步数据库模型并初始化数据：

- **自动创建表结构**：使用 Sequelize 的 `sync()` 方法创建不存在的表
- **自动初始化数据**：首次启动时自动创建默认管理员账户和示例会议室数据

如果需要手动执行数据库迁移和初始化：

```bash
cd server
npm run db:migrate
```

这将：
1. 同步数据库表结构（只创建不存在的表，不修改现有表）
2. 创建默认管理员账户（如果不存在）：`admin` / `123456`
3. 创建默认管理者账户（如果不存在）：`manager` / `123456`
4. 创建8个示例会议室（如果不存在）

> **注意**：系统使用智能检测机制，不会重复创建已存在的数据。

### 构建生产版本

**构建后端：**

```bash
cd server
npm run build
```

**构建前端：**

```bash
cd client
npm run build
```

## 注意事项

1. **安全配置**：
   - 生产环境请修改默认的 `JWT_SECRET`
   - 生产环境请立即修改默认管理员密码（`admin123` / `123456`）
   - 使用环境变量管理敏感信息

2. **数据库**：
   - 确保MySQL服务正在运行
   - 首次运行会自动创建数据库表结构
   - 系统会自动初始化默认管理员账户和示例数据
   - 如果表已存在且结构正确，不会重复创建

3. **邮件服务**：
   - 需要配置正确的SMTP信息才能发送邮件通知
   - 如果未配置邮件服务，系统仍可正常运行，但不会发送邮件
   - QQ邮箱需要使用授权码而不是登录密码

4. **移动端访问**：
   - 局域网访问需要确保电脑和手机在同一WiFi网络
   - 如需公网访问，建议将项目部署到云服务器
   - 移动端已优化响应式布局，支持各种屏幕尺寸

## 许可证

MIT License

