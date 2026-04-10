# MaleDele - 澳洲游戏交友社交 App

一款专为澳大利亚华人游戏玩家打造的社交匹配平台，帮助你找到志同道合的游戏伙伴。

## 功能特性

- **账号系统** — 邮箱注册/登录，个人资料管理
- **大厅系统** — 创建或加入游戏大厅，实时匹配队友
- **实时聊天** — 大厅内即时消息通讯
- **管理后台** — 内容审核与用户管理
- **多游戏支持** — 支持多种热门游戏分类

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | [Expo](https://expo.dev) (React Native) |
| 路由 | Expo Router (文件系统路由) |
| 后端/数据库 | [Supabase](https://supabase.com) (PostgreSQL + Realtime) |
| 认证 | Supabase Auth |
| 语言 | TypeScript |

## 项目结构

```
au-game-social/
├── app/                    # 页面路由（Expo Router）
│   ├── (auth)/             # 登录/注册页面
│   ├── (tabs)/             # 主标签页
│   ├── admin/              # 管理后台
│   └── lobby/              # 大厅详情页
├── components/             # 可复用 UI 组件
├── services/               # Supabase API 服务层
│   ├── auth.service.ts
│   ├── lobby.service.ts
│   ├── chat.service.ts
│   └── admin.service.ts
├── contexts/               # React Context 状态管理
├── lib/                    # Supabase 客户端初始化
├── hooks/                  # 自定义 React Hooks
├── constants/              # 常量配置
└── supabase/
    └── migrations/         # 数据库迁移 SQL
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制示例文件并填入你的 Supabase 凭据：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. 初始化数据库

在 Supabase 控制台的 SQL Editor 中执行：

```
supabase/migrations/001_initial.sql
```

### 4. 启动开发服务器

```bash
npx expo start
```

用 Expo Go App 扫描二维码，或按 `a` 启动 Android 模拟器。

## 环境要求

- Node.js 18+
- npm 9+
- Expo Go（手机）或 Android/iOS 模拟器

## License

MIT
