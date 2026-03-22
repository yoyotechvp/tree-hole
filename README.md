# 匿名树洞

一个基于 Next.js 16 的匿名树洞应用，用户可以匿名发布心声、评论、点赞和收藏。

## 功能特性

- 用户注册、登录、登出
- 匿名发布树洞帖子
- 浏览帖子列表（支持分页加载）
- 查看帖子详情和评论
- 点赞和收藏帖子
- 用户中心（我的发布、评论过、点赞过、收藏过）

## 技术栈

- **前端**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **后端**: Next.js API Routes
- **数据库**: SQLite (Prisma ORM)
- **认证**: JWT (Cookie-based)

## 环境要求

- Node.js 18+
- npm 或 pnpm

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件：

```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="your-super-secret-key-change-in-production"
```

### 3. 初始化数据库

```bash
npx prisma migrate dev
```

### 4. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 项目结构

```
src/
├── app/
│   ├── api/                    # API 路由
│   │   ├── auth/               # 认证相关
│   │   ├── posts/              # 帖子相关
│   │   └── user/               # 用户中心
│   ├── create-post/            # 发帖页面
│   ├── login/                  # 登录页面
│   ├── register/               # 注册页面
│   ├── posts/[id]/             # 帖子详情页
│   ├── user/                   # 用户中心
│   ├── layout.tsx              # 根布局
│   └── page.tsx                # 首页
├── lib/
│   ├── auth.ts                 # 认证工具函数
│   └── prisma.ts               # Prisma 客户端
└── middleware.ts               # 路由保护中间件
```

## 部署指南

### 生产环境配置

1. 设置生产环境变量：

```env
DATABASE_URL="file:./prisma/prod.db"
JWT_SECRET="your-production-secret-key"
NODE_ENV="production"
```

2. 构建并启动：

```bash
npm run build
npm start
```

### 数据库迁移

生产环境首次部署时：

```bash
npx prisma migrate deploy
```

## API 接口

### 认证

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |

### 帖子

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| GET | /api/posts | 获取帖子列表 | 否 |
| POST | /api/posts | 创建帖子 | 是 |
| GET | /api/posts?id={id} | 获取单个帖子 | 否 |
| GET | /api/posts/{id}/comments | 获取评论 | 否 |
| POST | /api/posts/{id}/comments | 发表评论 | 是 |
| POST | /api/posts/{id}/like | 点赞/取消点赞 | 是 |
| POST | /api/posts/{id}/favorite | 收藏/取消收藏 | 是 |

### 用户中心

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| GET | /api/user/posts | 我的发布 | 是 |
| GET | /api/user/commented | 评论过的帖子 | 是 |
| GET | /api/user/liked | 点赞过的帖子 | 是 |
| GET | /api/user/favorites | 收藏的帖子 | 是 |

## 开发命令

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 代码检查
```

## License

MIT
