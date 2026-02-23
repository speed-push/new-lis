# LIS 后台管理系统 + AI 智能副驾 - Agent 工作流指南

## Project Context

医疗 LIS（实验室信息管理系统）后台管理系统 + 可嵌入式 AI 智能助理。
技术栈：Next.js 15 (App Router) + TypeScript + Tailwind CSS + Shadcn UI + Prisma + SQLite + Vercel AI SDK + MiniMax。

> 详细的项目需求和任务定义见 task.json 和 project.md。

---

## MANDATORY: Agent Workflow

每个新的 Agent 会话 **必须** 严格遵循以下工作流：

### Step 1: 初始化环境

```bash
cd new-lis && pnpm install && pnpm run dev
```

如果项目尚未初始化（没有 package.json），请先根据 task.json 中 Phase 0 的任务进行项目初始化。

初始化完成后确保：
- 所有依赖已安装
- 开发服务器运行在 http://localhost:3000
- 数据库已迁移（`npx prisma migrate dev`）

**不要跳过这一步。** 确认服务器正常运行后再继续。

### Step 2: 选择下一个任务

阅读 `task.json` 并选择 **一个** 任务来完成。

选择标准（按优先级排序）：
1. 选择 `passes: false` 的任务
2. 考虑依赖关系 — 基础功能必须先完成（Phase 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8）
3. 在同一 Phase 内，按 id 从小到大的顺序执行
4. 选择当前最高优先级的未完成任务

### Step 3: 实现任务

- 仔细阅读任务的 description 和 steps
- 按照 steps 逐步实现所有功能
- 遵循已有的代码模式和约定（参见 .cursor/rules/ 中的规则）
- 如果该任务有前置依赖（`dependencies` 字段），确保前置任务已完成

### Step 4: 彻底测试

实现完成后，验证任务中的 **所有步骤**：

**强制测试要求（Testing Requirements - MANDATORY）：**

1. **大幅度页面修改**（新建页面、重写组件、修改核心交互）：
   - **必须在浏览器中测试！** 使用 MCP Playwright 工具
   - 验证页面能正确加载和渲染
   - 验证表单提交、按钮点击等交互功能
   - 截图确认 UI 正确显示

2. **后端 API 修改**（新建或修改 API Route）：
   - 使用 curl 或浏览器测试 API 端点
   - 验证正常请求和异常请求的响应
   - 确认 Prisma 数据库操作正确

3. **小幅度代码修改**（修复 bug、调整样式、添加辅助函数）：
   - 可以使用单元测试或 lint/build 验证
   - 如有疑虑，仍建议浏览器测试

4. **所有修改必须通过**：
   - `pnpm run lint` 无错误
   - `pnpm run build` 构建成功
   - 浏览器/API 测试验证功能正常

**测试清单：**
- [ ] 代码没有 TypeScript 错误
- [ ] lint 通过
- [ ] build 成功
- [ ] 功能在浏览器中正常工作（对于 UI 相关修改）
- [ ] API 接口返回正确数据（对于后端修改）

### Step 5: 更新进度

将工作内容写入 `progress.txt`：

```
## [Date] - Task [id]: [task title]

### What was done:
- [具体的修改内容]

### Files changed:
- [修改的文件列表]

### Testing:
- [如何测试的，验证了什么]

### Notes:
- [给未来 Agent 的注意事项]
```

### Step 6: 提交更改（包含 task.json 更新）

**IMPORTANT: 所有更改必须在同一个 commit 中提交，包括 task.json 的更新！**

流程：
1. 更新 `task.json`，将任务的 `passes` 从 `false` 改为 `true`
2. 更新 `progress.txt` 记录工作内容
3. 一次性提交所有更改：

```bash
git add .
git commit -m "Task [id]: [task title] - completed"
```

**规则:**
- 只有在所有步骤都验证通过后才标记 `passes: true`
- 永远不要删除或修改任务描述
- 永远不要从列表中移除任务
- **一个 task 的所有内容（代码、progress.txt、task.json）必须在同一个 commit 中提交**

---

## ⚠️ 阻塞处理（Blocking Issues）

**如果任务无法完成测试或需要人工介入，必须遵循以下规则：**

### 需要停止任务并请求人工帮助的情况：

1. **缺少环境配置**：
   - .env.local 需要填写真实的 API 密钥（MiniMax、NextAuth Secret）
   - 数据库连接问题
   - 外部服务需要开通账号

2. **外部依赖不可用**：
   - 第三方 API 服务宕机
   - pnpm 包版本冲突无法解决
   - Node.js 版本不兼容

3. **测试无法进行**：
   - 功能依赖外部 AI API 尚未配置
   - 需要特定测试数据
   - 浏览器测试环境异常

### 阻塞时的正确操作：

**DO NOT（禁止）：**
- ❌ 提交 git commit
- ❌ 将 task.json 的 passes 设为 true
- ❌ 假装任务已完成
- ❌ 跳过测试直接标记完成

**DO（必须）：**
- ✅ 在 progress.txt 中记录当前进度和阻塞原因
- ✅ 输出清晰的阻塞信息，说明需要人工做什么
- ✅ 停止任务，等待人工介入

### 阻塞信息格式：

```
🚫 任务阻塞 - 需要人工介入

**当前任务**: Task [id] - [title]

**已完成的工作**:
- [已完成的代码/配置]

**阻塞原因**:
- [具体说明为什么无法继续]

**需要人工帮助**:
1. [具体的步骤 1]
2. [具体的步骤 2]
...

**解除阻塞后**:
- 运行 [命令] 继续任务
```

---

## Project Structure

```
new-lis/
├── CLAUDE.md              # 本文件 - Agent 工作流指南
├── task.json              # 任务定义（唯一事实来源）
├── progress.txt           # 每次会话的进度日志
├── project.md             # 项目完整规划文档
├── .cursor/rules/         # Cursor AI 规则
├── prisma/                # 数据库模型和迁移
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── login/         # 登录页
│   │   ├── dashboard/     # 后台管理
│   │   └── api/           # API 路由
│   ├── components/        # React 组件
│   │   ├── ui/            # Shadcn UI 基础组件
│   │   ├── layout/        # 布局组件
│   │   ├── patients/      # 患者业务组件
│   │   ├── reports/       # 检验单业务组件
│   │   └── ai-assistant/  # AI 助理组件
│   ├── lib/               # 工具函数和配置
│   ├── hooks/             # 自定义 Hooks
│   └── types/             # 类型定义
├── tests/                 # 测试文件
├── sdk/                   # 可嵌入 AI 助手 SDK
└── public/                # 静态资源
```

## Commands

```bash
# 开发
pnpm run dev          # 启动开发服务器
pnpm run build        # 生产构建
pnpm run lint         # 运行 ESLint
pnpm run start        # 启动生产服务器

# 数据库
npx prisma migrate dev --name <name>   # 创建迁移
npx prisma db seed                      # 填充种子数据
npx prisma studio                       # 打开数据库管理 UI
npx prisma generate                     # 生成 Prisma Client

# 测试
pnpm run test         # 运行单元测试（Vitest）
pnpm run test:e2e     # 运行 E2E 测试（Playwright）
pnpm run test:cov     # 测试覆盖率报告
```

## Coding Conventions

- TypeScript strict 模式，禁止 any
- 函数式组件 + Hooks
- Tailwind CSS 4 样式
- Shadcn UI 组件库（从 @/components/ui/ 导入）
- Prisma Client 单例（从 @/lib/db 导入）
- Zod 数据校验（前后端共用）
- API 统一响应格式：`{ success: boolean, data?: T, error?: string }`
- 路径别名：`@/` → `src/`
- UI 文本使用中文，代码使用英文

---

## Key Rules

1. **一次一个任务** — 专注完成一个任务，做好做全
2. **测试后才标记完成** — 所有 steps 必须通过验证
3. **UI 修改必须浏览器测试** — 新建或大幅修改页面必须用 MCP Playwright 在浏览器中测试
4. **API 修改必须接口测试** — 新建或修改 API 必须用 curl 测试请求响应
5. **记录进度** — 在 progress.txt 中详细记录，帮助未来的 Agent 理解上下文
6. **一个 commit 一个 task** — 所有更改（代码、progress.txt、task.json）必须在同一个 commit 中
7. **不要删除任务** — 只能将 `passes: false` 改为 `true`
8. **阻塞时停下** — 需要人工介入时，不要提交，输出阻塞信息并停止
9. **遵循现有模式** — 查看已有代码的风格和模式，保持一致
10. **数据库操作通过 Prisma** — 所有数据库操作必须通过 `@/lib/db` 的 Prisma Client
