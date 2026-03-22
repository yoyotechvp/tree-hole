# 匿名树洞

一个基于 Next.js 16 的匿名社交平台，用户可以发布树洞、评论、点赞和收藏。

## 技术栈

- **框架**: Next.js 16.2.0 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **数据库**: SQLite + Prisma ORM
- **认证**: JWT + Cookie

## 功能特性

- **匿名用户**: 浏览首页帖子列表、查看帖子详情和评论
- **注册用户**: 注册、登录、退出
- **登录用户**:
  - 发布树洞
  - 评论帖子
  - 点赞/取消点赞
  - 收藏/取消收藏
  - 用户中心查看：我的发布、我的评论、我的点赞、我的收藏

## 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── auth/          # 认证相关 (登录/注册/退出)
│   │   ├── posts/         # 帖子相关 API
│   │   └── user/          # 用户中心 API
│   ├── create-post/       # 发布帖子页面
│   ├── login/             # 登录页面
│   ├── posts/[id]/        # 帖子详情页
│   ├── register/          # 注册页面
│   ├── user/              # 用户中心页面
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── lib/                   # 工具库
│   ├── auth.ts            # 认证工具函数
│   └── prisma.ts          # Prisma 客户端
├── middleware.ts          # 中间件 (权限控制)
└── global.d.ts            # 全局类型定义

prisma/
├── schema.prisma          # 数据库模型定义
└── migrations/            # 数据库迁移文件
```

## 开发环境配置

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件：

```env
# 数据库配置 (SQLite)
DATABASE_URL="file:./prisma/dev.db"

# JWT 密钥 (生产环境请使用强密钥)
JWT_SECRET="your-secret-key-here"
```

### 3. 初始化数据库

```bash
# 生成 Prisma 客户端
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev

# (可选) 打开 Prisma Studio 查看数据
npx prisma studio
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 生产环境部署

### 1. 构建

```bash
npm run build
```

### 2. 生产环境环境变量

```env
# 数据库配置 (生产环境建议使用 PostgreSQL/MySQL)
DATABASE_URL="postgresql://user:password@localhost:5432/treehole"

# JWT 密钥 (必须设置强密钥)
JWT_SECRET="your-production-secret-key-min-32-chars"

# Node 环境
NODE_ENV="production"
```

### 3. 启动生产服务器

```bash
npm start
```

## 数据库模型

### User (用户)
- id, username, email, password, createdAt
- 关联: posts, comments, likes, favorites

### Post (帖子)
- id, content, userId, createdAt
- 关联: user, comments, likes, favorites
- 计数: commentCount, likeCount, favoriteCount

### Comment (评论)
- id, content, userId, postId, createdAt
- 关联: user, post

### Like (点赞)
- id, userId, postId, createdAt
- 关联: user, post
- 唯一约束: userId + postId

### Favorite (收藏)
- id, userId, postId, createdAt
- 关联: user, post
- 唯一约束: userId + postId

## API 接口

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `POST /api/auth/logout` - 退出

### 帖子
- `GET /api/posts` - 获取帖子列表 (支持分页: cursor, limit)
- `GET /api/posts?id={id}` - 获取单个帖子
- `GET /api/posts?after={timestamp}` - 获取新帖子
- `POST /api/posts` - 创建帖子 (需登录)

### 评论
- `GET /api/posts/{postId}/comments` - 获取评论列表
- `POST /api/posts/{postId}/comments` - 发表评论 (需登录)

### 点赞/收藏
- `POST /api/posts/{postId}/like` - 点赞/取消点赞 (需登录)
- `POST /api/posts/{postId}/favorite` - 收藏/取消收藏 (需登录)

### 用户中心
- `GET /api/user/posts` - 我的发布 (需登录)
- `GET /api/user/commented` - 我评论过的帖子 (需登录)
- `GET /api/user/liked` - 我点赞过的帖子 (需登录)
- `GET /api/user/favorites` - 我收藏的帖子 (需登录)

## 脚本命令

```bash
npm run dev      # 开发模式
npm run build    # 构建生产版本
npm start        # 启动生产服务器
npm run lint     # 运行 ESLint 检查
```

## 注意事项

1. **Next.js 16 变化**: 本项目使用 Next.js 16，API 路由的 `params` 参数现在是 Promise，需要使用 `await` 解析
2. **中间件**: 当前使用 `middleware.ts`，Next.js 16 已将其标记为 deprecated，建议后续迁移到 `proxy.ts`
3. **数据库**: 开发环境使用 SQLite，生产环境建议使用 PostgreSQL 或 MySQL
4. **JWT 密钥**: 生产环境务必设置强密钥，避免使用默认值

## 许可证

MIT
