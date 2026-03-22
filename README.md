# 匿名树洞 - Anonymouse Tree Hole

一个基于 Next.js 16 + Prisma + SQLite 的匿名社区平台，用户可以匿名发布帖子、评论、点赞和收藏。

## 功能特性

- ✅ 用户注册、登录、退出
- ✅ 匿名发布树洞帖子
- ✅ 帖子列表展示（支持分页加载更多）
- ✅ 帖子详情页与评论功能
- ✅ 点赞、收藏功能
- ✅ 用户中心（我的发布、我的评论、我的点赞、我的收藏）
- ✅ 实时新内容检测

## 技术栈

- **框架**: Next.js 16 (App Router + Turbopack)
- **语言**: TypeScript
- **数据库**: SQLite + Prisma ORM
- **样式**: Tailwind CSS 4.0
- **认证**: JWT + Cookie

## 环境要求

- Node.js 18+
- npm 或 pnpm

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件（如果不存在）：

```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="your-secret-key-here-change-in-production"
```

> **注意**: 在生产环境中请务必修改 `JWT_SECRET` 为安全的随机字符串。

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev --name init
```

### 4. 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 运行代码检查 |
| `npx prisma studio` | 打开数据库可视化工具 |

## 项目结构

```
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API 路由
│   │   ├── create-post/  # 发布帖子页面
│   │   ├── login/        # 登录页面
│   │   ├── posts/[id]/   # 帖子详情页面
│   │   ├── register/     # 注册页面
│   │   ├── user/         # 用户中心
│   │   ├── globals.css   # 全局样式
│   │   ├── layout.tsx    # 根布局
│   │   └── page.tsx      # 首页
│   ├── lib/              # 工具库
│   │   ├── auth.ts       # 认证工具
│   │   └── prisma.ts     # Prisma 客户端
│   ├── types/            # TypeScript 类型定义
│   └── middleware.ts     # Next.js 中间件
├── prisma/
│   ├── schema.prisma     # Prisma Schema
│   ├── migrations/       # 数据库迁移文件
│   └── dev.db            # SQLite 数据库文件
├── .env                  # 环境变量
├── package.json          # 项目依赖
├── next.config.ts        # Next.js 配置
└── tsconfig.json         # TypeScript 配置
```

## API 接口

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户退出

### 帖子接口

- `GET /api/posts` - 获取帖子列表（支持 cursor 分页）
  - 查询参数: `cursor`, `limit`, `after`
- `GET /api/posts?id={postId}` - 获取单个帖子
- `POST /api/posts` - 创建新帖子（需要认证）

### 评论接口

- `GET /api/posts/[postId]/comments` - 获取帖子评论
- `POST /api/posts/[postId]/comments` - 发表评论（需要认证）

### 互动接口

- `POST /api/posts/[postId]/like` - 点赞/取消点赞（需要认证）
- `POST /api/posts/[postId]/favorite` - 收藏/取消收藏（需要认证）

### 用户接口

- `GET /api/user/posts` - 获取用户发布的帖子
- `GET /api/user/commented` - 获取用户评论过的帖子
- `GET /api/user/liked` - 获取用户点赞过的帖子
- `GET /api/user/favorites` - 获取用户收藏的帖子

## 部署指南

### 生产环境构建

```bash
npm run build
npm run start
```

### 环境变量

在生产环境中需要设置以下环境变量：

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `DATABASE_URL` | 数据库连接字符串 | 是 |
| `JWT_SECRET` | JWT 加密密钥 | 是 |

### 数据库

生产环境建议使用 PostgreSQL 或 MySQL 替代 SQLite。修改 `prisma/schema.prisma` 中的 `datasource db` 配置即可。

## 开发说明

### 目录结构说明

- 所有业务代码位于 `src/app/` 目录下，采用 Next.js App Router 模式
- API 路由位于 `src/app/api/` 目录下
- 工具函数位于 `src/lib/` 目录下
- 类型定义位于 `src/types/` 目录下

### Next.js 16 注意事项

- 动态路由参数 `params` 现在是 Promise 类型，需要使用 `await` 或 `React.use()`
- Server Components 与 Client Components 需要明确区分（使用 `'use client'` 指令）
- Middleware 已更名为 Proxy，但旧写法仍兼容

## License

MIT
