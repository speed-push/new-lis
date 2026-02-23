# SaaS 数据看板 Copilot — 医疗 LIS 后台管理系统 + AI 智能副驾

## 项目概述

从 0 到 1 实现一个简单的医疗 LIS（实验室信息管理系统）后台管理系统，并封装一个独立的 AI 助理组件（Copilot Widget），可内嵌到任何后台管理系统，支持通过 AI 助手对数据进行增删改查。项目涵盖前端、后端、数据库、自动化测试、上线全流程。

---

## 一、核心技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 全栈框架 | Next.js 15 (App Router) + TypeScript | 前后端同构 |
| UI 库 | Tailwind CSS 4 + Shadcn UI | Cursor 友好型组件库 |
| 数据库 | SQLite (开发) → PostgreSQL (生产) | 渐进式升级 |
| ORM | Prisma | 类型安全的数据库操作 |
| 认证 | NextAuth.js (Auth.js v5) | 开箱即用的登录方案 |
| AI 核心 | Vercel AI SDK | 流式对话 + Tool Calling |
| 大模型 | MiniMax-Text-01 | 国产高性价比模型 |
| 表单验证 | Zod | 前后端统一校验 |
| 测试 | Vitest + Playwright | 单元测试 + E2E |
| 部署 | Vercel | 一键上线 |

---

## 二、项目目录结构（预期）

```
new-lis/
├── .cursor/rules/          # Cursor AI 规则
├── .env.local               # 环境变量（不提交）
├── prisma/
│   ├── schema.prisma        # 数据库模型
│   ├── seed.ts              # 种子数据
│   └── migrations/          # 迁移文件
├── src/
│   ├── app/
│   │   ├── layout.tsx       # 根布局
│   │   ├── page.tsx         # 首页（重定向到 dashboard）
│   │   ├── login/           # 登录页
│   │   ├── dashboard/
│   │   │   ├── layout.tsx   # 后台布局（侧边栏 + Header）
│   │   │   ├── page.tsx     # 仪表盘首页
│   │   │   ├── patients/    # 患者管理
│   │   │   ├── reports/     # 检验单管理
│   │   │   └── settings/    # 系统设置
│   │   └── api/
│   │       ├── auth/        # 认证接口
│   │       ├── patients/    # 患者 CRUD
│   │       ├── reports/     # 检验单 CRUD
│   │       └── chat/        # AI 对话接口
│   ├── components/
│   │   ├── ui/              # Shadcn UI 基础组件
│   │   ├── layout/          # 布局组件（Sidebar, Header）
│   │   ├── patients/        # 患者相关业务组件
│   │   ├── reports/         # 检验单相关业务组件
│   │   └── ai-assistant/    # AI 助理组件
│   ├── lib/
│   │   ├── db.ts            # Prisma 客户端单例
│   │   ├── auth.ts          # 认证配置
│   │   ├── ai.ts            # AI SDK 配置
│   │   ├── validations/     # Zod schema 定义
│   │   └── utils.ts         # 通用工具函数
│   ├── hooks/               # 自定义 React Hooks
│   └── types/               # TypeScript 类型定义
├── tests/
│   ├── unit/                # 单元测试
│   ├── integration/         # 集成测试
│   └── e2e/                 # E2E 测试（Playwright）
├── public/                  # 静态资源
├── sdk/                     # 可嵌入 AI 助手 SDK
│   └── assistant.js         # 独立分发脚本
└── docs/                    # 项目文档
```

---

## 三、任务拆分与执行计划

### Phase 0: 项目初始化与基础设施 ⬜

> 目标：搭建项目骨架，配好所有工具链

- [ ] **0.1 项目脚手架**
  - 初始化 Next.js 15 项目（App Router + TypeScript + Tailwind CSS + src 目录）
  - 配置 `tsconfig.json` 路径别名 `@/`
  - 配置 ESLint + Prettier
  - 初始化 Git 仓库 + `.gitignore`

- [ ] **0.2 UI 组件库安装**
  - 安装并初始化 Shadcn UI（含 components.json 配置）
  - 安装 lucide-react 图标库
  - 预装常用 Shadcn 组件：Button, Input, Table, Dialog, Form, Card, Badge, DropdownMenu, Sheet, Tabs, Toast

- [ ] **0.3 数据库初始化**
  - 安装 Prisma，初始化 SQLite 数据库
  - 创建 `src/lib/db.ts`（Prisma Client 单例，防热更新连接泄漏）
  - 配置 `.env.local` 中的 `DATABASE_URL`

- [ ] **0.4 项目通用配置**
  - 安装 Zod 用于数据校验
  - 安装 date-fns 处理日期
  - 创建 `src/lib/utils.ts`（cn 工具函数等）
  - 创建 `src/types/index.ts` 全局类型定义

**验收标准：** `pnpm run dev` 正常启动，访问 `localhost:3000` 看到默认页面

---

### Phase 1: 数据库设计与 CRUD API ⬜

> 目标：设计 LIS 数据模型，实现所有后端接口

- [ ] **1.1 Prisma Schema 设计**
  - Patient（患者）：id, name, age, gender, phone, createdAt, updatedAt
  - TestReport（检验单）：id, patientId(外键), sampleType(样本类型), testItem(检验项目), status(待检验/检验中/已出结果/异常), resultData(JSON), doctorName(送检医生), createdAt, updatedAt
  - User（系统用户）：id, email, name, password(hash), role(admin/doctor/lab_tech), createdAt

- [ ] **1.2 种子数据与迁移**
  - 编写 `prisma/seed.ts`：至少 10 个患者 + 20 张检验单 + 2 个系统用户
  - 执行 `npx prisma migrate dev --name init` 创建数据库
  - 执行 `npx prisma db seed` 填充测试数据

- [ ] **1.3 Zod 校验 Schema**
  - 在 `src/lib/validations/` 中定义所有实体的创建/更新 Schema
  - 前后端复用同一套校验逻辑

- [ ] **1.4 Patient CRUD API**
  - `GET /api/patients` — 分页查询 + 姓名模糊搜索
  - `POST /api/patients` — 新增患者（Zod 校验入参）
  - `GET /api/patients/[id]` — 查询单个患者详情
  - `PUT /api/patients/[id]` — 更新患者信息
  - `DELETE /api/patients/[id]` — 删除患者
  - 统一错误响应格式 `{ success: boolean, data?: T, error?: string }`

- [ ] **1.5 TestReport CRUD API**
  - `GET /api/reports` — 分页查询 + 按患者/状态筛选
  - `POST /api/reports` — 新增检验单
  - `GET /api/reports/[id]` — 查询单个检验单详情
  - `PUT /api/reports/[id]` — 更新检验单（含状态变更）
  - `DELETE /api/reports/[id]` — 删除检验单
  - 关联查询：返回检验单时自动携带患者姓名

- [ ] **1.6 API 单元测试**
  - 安装 Vitest + @testing-library/react
  - 为每个 API 端点编写至少 2 个用例（正常 + 异常）
  - 配置 `vitest.config.ts` 和测试脚本

**验收标准：** 用 curl 或 Postman 测通所有 API，`pnpm run test` 全部通过

---

### Phase 2: 认证与权限 ⬜

> 目标：实现登录系统和基本的权限控制

- [ ] **2.1 NextAuth.js 配置**
  - 安装 next-auth v5 (Auth.js)
  - 配置 Credentials Provider（邮箱 + 密码登录）
  - 密码使用 bcrypt 加盐哈希存储
  - 配置 Session 策略（JWT）
  - 设置 `NEXTAUTH_SECRET` 环境变量

- [ ] **2.2 登录页面**
  - 创建 `src/app/login/page.tsx`
  - 美观的居中卡片登录表单（邮箱 + 密码）
  - 表单校验 + 登录错误提示
  - 登录成功后跳转 `/dashboard`

- [ ] **2.3 路由保护中间件**
  - 创建 `middleware.ts` 保护 `/dashboard/*` 路由
  - 未登录用户自动跳转到 `/login`
  - API 接口增加认证校验（读取 session）

- [ ] **2.4 用户信息展示**
  - Header 组件展示当前登录用户名/头像
  - 实现退出登录功能

**验收标准：** 未登录无法访问后台页面，登录后正常使用所有功能

---

### Phase 3: 后台管理前端 UI ⬜

> 目标：构建一个专业、现代化的 LIS 管理界面

- [ ] **3.1 后台布局组件**
  - `src/app/dashboard/layout.tsx`：左侧深色侧边栏 + 顶部 Header
  - 侧边栏导航项：仪表盘概览、患者管理、检验单管理、系统设置
  - 侧边栏支持折叠/展开
  - Header 包含面包屑导航 + 用户头像下拉菜单
  - 响应式设计：移动端侧边栏变为抽屉式（Sheet）

- [ ] **3.2 仪表盘首页**
  - `src/app/dashboard/page.tsx`
  - 顶部 4 张统计卡片：今日检验量、待检验数、患者总数、异常报告数
  - 底部区域：最近检验单列表（最新 5 条）

- [ ] **3.3 患者管理页面**
  - `src/app/dashboard/patients/page.tsx`
  - 数据表格（Shadcn Table）：姓名、性别、年龄、手机、创建时间、操作
  - 顶部搜索栏（姓名模糊搜索）+ 新增按钮
  - 新增/编辑患者：弹出 Dialog 表单（使用 react-hook-form + Zod）
  - 删除患者：二次确认对话框
  - 分页控件
  - 加载状态（Skeleton）

- [ ] **3.4 检验单管理页面**
  - `src/app/dashboard/reports/page.tsx`
  - 数据表格：检验项目、患者姓名、样本类型、状态（Badge 颜色区分）、送检医生、创建时间、操作
  - 按状态 Tab 筛选（全部 / 待检验 / 检验中 / 已出结果 / 异常）
  - 新增检验单：Dialog 表单，患者字段为搜索下拉选择
  - 查看详情：侧滑面板或详情页展示检验结果
  - 状态变更操作

- [ ] **3.5 系统设置页面**
  - `src/app/dashboard/settings/page.tsx`
  - 基本设置：系统名称、Logo
  - AI 助手设置：模型选择、API Key 配置入口
  - 用户管理（列表展示，仅 admin 可见）

- [ ] **3.6 全局 UI 优化**
  - 统一 Toast 提示（操作成功/失败）
  - 全局加载状态处理
  - 空状态占位图
  - 主题色统一（医疗蓝 + 白色为主色调）

**验收标准：** 所有页面 UI 完整，数据 CRUD 操作流畅，移动端适配良好

---

### Phase 4: AI 助理核心能力 ⬜

> 目标：接入大模型，让 AI 学会调用 CRUD API（Function Calling）

- [ ] **4.1 AI SDK 与模型配置**
  - 安装 `ai` (Vercel AI SDK) 和 `@ai-sdk/openai`
  - 在 `src/lib/ai.ts` 中配置 MiniMax 模型客户端
  - 配置 `MINIMAX_API_KEY` 环境变量
  - 创建 `src/app/api/chat/route.ts` 流式对话接口

- [ ] **4.2 定义 AI Tools（Function Calling）**
  - `query_patients`：根据姓名模糊搜索患者，返回列表
  - `add_patient`：新增患者，接收姓名/年龄/性别/手机，写入数据库
  - `query_reports`：查询某患者的检验单列表
  - `add_report`：新增检验单
  - `update_report_status`：更新检验单状态
  - `get_dashboard_stats`：获取仪表盘统计数据
  - 每个 Tool 使用 Zod 定义严格的入参 Schema
  - 每个 Tool 的 execute 函数调用 Prisma 直接操作数据库

- [ ] **4.3 AI 系统提示词设计**
  - 编写高质量的 System Prompt
  - 明确角色定位：你是一个 LIS 系统的智能助手
  - 规范回复格式：操作结果用结构化格式返回
  - 限定边界：仅操作被授权的数据，拒绝越权请求

- [ ] **4.4 AI 接口安全与限流**
  - Chat API 增加认证校验
  - 基本的请求频率限制
  - 敏感操作（删除）需二次确认

**验收标准：** 通过 API 发送自然语言指令，AI 能正确调用工具完成数据操作

---

### Phase 5: AI 助理前端组件 ⬜

> 目标：开发悬浮聊天窗组件，实现 AI 与页面联动

- [ ] **5.1 AIAssistantWidget 组件**
  - `src/components/ai-assistant/AIAssistantWidget.tsx`
  - 右下角悬浮圆形按钮（带呼吸动画）
  - 点击展开聊天窗口（类 ChatGPT UI）
  - 使用 `useChat` Hook 对接 `/api/chat`
  - 支持 Markdown 渲染（安装 react-markdown）
  - 消息列表支持 AI 思考状态指示器
  - 支持清空对话历史
  - 将组件引入 `dashboard/layout.tsx` 全局可用

- [ ] **5.2 Tool 调用结果可视化**
  - AI 执行 Tool 时，在聊天窗中展示执行状态（加载中 / 成功 / 失败）
  - 查询结果以格式化卡片/表格形式展示（非纯文本）
  - 新增/更新操作展示操作摘要

- [ ] **5.3 AI 操作与页面数据联动**
  - AI 执行写操作（add/update/delete）后，自动刷新当前页面的数据表格
  - 实现方案：全局事件总线 或 React Context + useCallback
  - 监听 `useChat` 的 `onFinish` / `onToolCall` 回调
  - 患者/检验单页面监听事件后触发数据重新拉取

- [ ] **5.4 快捷指令与引导**
  - 聊天窗底部展示常用快捷指令按钮
  - 示例："查询今日待检验单" / "新增患者" / "统计概览"
  - 首次打开时展示欢迎语和使用引导

**验收标准：** 悬浮聊天框流畅运行，AI 操作自动同步到管理界面

---

### Phase 6: 自动化测试 ⬜

> 目标：建立完整的测试体系，确保代码质量

- [ ] **6.1 单元测试（Vitest）**
  - API Route Handlers 测试（各接口正常/异常/边界用例）
  - Zod Schema 校验测试
  - 工具函数测试
  - AI Tools 的 execute 函数测试

- [ ] **6.2 组件测试（Vitest + Testing Library）**
  - 关键表单组件渲染和交互测试
  - 数据表格组件测试
  - AIAssistantWidget 组件基本交互测试

- [ ] **6.3 E2E 测试（Playwright）**
  - 登录流程测试
  - 患者管理完整 CRUD 流程测试
  - 检验单管理完整 CRUD 流程测试
  - AI 助理对话 + 数据操作联动测试
  - 配置 `playwright.config.ts`

- [ ] **6.4 测试基础设施**
  - 配置测试数据库（独立 SQLite 文件）
  - 编写测试夹具（fixtures）和工厂函数
  - 配置 CI 中的测试脚本
  - 测试覆盖率报告

**验收标准：** `pnpm run test` 单元测试全过，`pnpm run test:e2e` E2E 测试全过，覆盖率 > 70%

---

### Phase 7: SDK 封装与独立分发 ⬜

> 目标：将 AI 助手封装为可嵌入任意系统的独立 SDK

- [ ] **7.1 SDK 脚本开发**
  - `sdk/assistant.js`：纯 JavaScript SDK，无框架依赖
  - 通过 `<script src="...">` 引入即可使用
  - 内部通过 iframe 嵌入 AI 聊天窗
  - 配置项：后端地址、主题色、位置、认证 Token

- [ ] **7.2 SDK 通信机制**
  - iframe 与宿主页面通过 `postMessage` 通信
  - 支持自定义事件回调（onToolCall, onMessage）
  - 跨域安全策略（配置 CORS + 允许的 origin 列表）

- [ ] **7.3 SDK 使用示例**
  - 编写纯 HTML 示例页面演示接入方式
  - 编写使用文档

**验收标准：** 在独立 HTML 页面中引入 SDK 脚本，能正常使用 AI 聊天功能

---

### Phase 8: 部署上线 ⬜

> 目标：完成生产环境部署，项目可公开访问

- [ ] **8.1 生产环境准备**
  - 审查并补全所有环境变量
  - 确保 `prisma generate` 在 build 脚本中执行
  - 检查所有 API 接口的错误处理和安全性
  - 移除所有调试代码和 console.log

- [ ] **8.2 Vercel 部署**
  - 连接 GitHub 仓库到 Vercel
  - 配置生产环境变量（数据库、AI Key、NextAuth Secret 等）
  - 数据库切换为 PostgreSQL（Vercel Postgres 或 Supabase）
  - 执行首次部署 + 验证

- [ ] **8.3 部署后验证**
  - 冒烟测试所有核心功能
  - 检查 HTTPS、CORS 配置
  - 验证 AI 对话功能正常

- [ ] **8.4 README 与文档**
  - 完整的中文 README.md
  - 本地开发环境搭建指南
  - 环境变量清单与说明
  - 系统架构图
  - 核心功能截图/GIF 演示

**验收标准：** 通过 Vercel URL 可以正常访问系统，所有功能正常运行

---

## 四、环境变量清单

```bash
# 数据库
DATABASE_URL="file:./dev.db"

# 认证
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# AI 模型
MINIMAX_API_KEY="your-minimax-api-key"
MINIMAX_API_BASE_URL="https://api.minimax.chat/v1"

# 部署后补充
# POSTGRES_URL="postgresql://..."
```

---

## 五、开发顺序与依赖关系

```
Phase 0 (初始化)
    ↓
Phase 1 (数据库 + API)
    ↓
Phase 2 (认证) ←── 可与 Phase 3 并行
    ↓
Phase 3 (前端 UI)
    ↓
Phase 4 (AI 核心能力)
    ↓
Phase 5 (AI 前端组件)
    ↓
Phase 6 (自动化测试) ←── 贯穿开发全程，此处为补全
    ↓
Phase 7 (SDK 封装)
    ↓
Phase 8 (部署上线)
```

---

## 六、里程碑时间线（建议）

| 里程碑 | 阶段 | 预计工作量 |
|--------|------|-----------|
| M1: 可运行的后端 | Phase 0 + 1 | 1 天 |
| M2: 可登录的后台 | Phase 2 + 3 | 1-2 天 |
| M3: AI 能对话和操作数据 | Phase 4 + 5 | 1-2 天 |
| M4: 测试完善 | Phase 6 | 0.5-1 天 |
| M5: SDK + 上线 | Phase 7 + 8 | 1 天 |
