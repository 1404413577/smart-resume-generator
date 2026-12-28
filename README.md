# 智能简历生成器

一个本地优先的在线简历编辑器：结构化填写简历内容，实时预览 10 套模板，调整配色与排版，导出 PDF / Word，并可选接入 AI 润色内容。

所有简历数据默认保存在浏览器本地（IndexedDB），不依赖后端服务。

## 功能

- **结构化编辑**：个人信息、个人简介、工作经历、教育背景、技能特长、项目经历、证书荣誉、语言能力。
- **实时预览**：A4 尺寸所见即所得，支持缩放、章节拖拽排序、头像位置调整。
- **模板中心**：10 套模板（现代单栏、经典单栏、紧凑高密度、高管商务、学术简洁、清单极简、时间轴、头像栏、杂志编辑、技术网格），支持实时缩略图预览。
- **设计工作室**：版式风格、配色方案、文字排版、页边距统一调整，修改即时生效。
- **导出**：PDF 走浏览器打印（矢量文字、可选中、ATS 友好）；Word 使用 `docx` 生成 `.docx` 文件；导出前检查缺失信息、空章节、头像体积和分页风险，失败时给出诊断建议。
- **多简历与版本历史**：支持新建、切换、重命名、复制、删除多份简历；自动保存快照并支持手动保存、恢复和删除历史版本。
- **JD 匹配与 ATS 检查**：粘贴岗位描述，在本地提取关键词并分析覆盖率、缺失关键词和 ATS 友好度，给出针对性修改建议。
- **AI 助手**：支持 OpenAI 兼容接口与 Gemini，对话式生成简历内容并可一键应用到对应章节，提供改进建议与质量评分。
- **本地保存**：编辑自动保存到 IndexedDB（间隔可在设置中调整），写入失败时回退到 localStorage；支持简历与设置 JSON 导入导出。
- **PWA**：可安装到桌面，离线缓存应用资源。

## 技术栈

- Vue 3（`<script setup>`）+ Vite 7
- Pinia
- Vue Router（hash 模式）
- Element Plus（按需注册组件）
- Dexie（IndexedDB）
- docx（Word 导出）
- vite-plugin-pwa

## 快速开始

要求 Node.js 22.22.2+ 或 24.15+（推荐 Node.js 24 LTS）。

```bash
npm install
npm run dev      # 启动开发服务器 http://localhost:5173
npm run build    # 生产构建，输出到 dist/
npm run preview  # 本地预览生产构建
```

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本（构建前自动生成图标） |
| `npm run preview` | 预览 `dist/` |
| `npm run check:templates` | 校验模板注册表（ID、分类、字段、组件映射） |
| `npm run create:template -- --id xxx --name 模板名 --category professional --suitable-for 前端,产品,运营` | 生成新模板组件与注册配置 |
| `npm run test` | 运行 Vitest 测试 |
| `npm run deploy:check` | 部署前检查 |
| `npm run deploy:vercel` / `npm run deploy:netlify` / `npm run deploy` | 部署到对应平台 |

## AI 配置

在「设置 → AI 设置」中选择引擎并填写配置，配置只保存在当前浏览器的 localStorage 中：

- **OpenAI 兼容接口**：填写 Base URL、API Key、模型名。DeepSeek、智谱、通义等兼容服务均可使用。
- **Gemini**：填写 Google AI Studio 获取的 API Key、模型名（默认 `gemini-1.5-flash`）。
- **Ollama**：选择 OpenAI 兼容接口，Base URL 填 `http://localhost:11434/v1`，API Key 可填任意非空值，模型填本地已拉取的模型名。

> 不要把 API Key 写进 `.env` 或提交到仓库：Vite 的 `VITE_*` 变量会被打包进前端产物。需要开箱即用的密钥时，请通过自己的后端代理转发。

## 数据与隐私

- 简历内容保存在 IndexedDB 数据库 `ResumeBuilderDB`（`resumes`、`settings` 表）；localStorage 仅用于旧版本数据迁移和写入失败兜底。
- 应用设置（含 AI 配置）保存在 localStorage 的 `resumeBuilderSettings`。
- 没有云同步、账号系统或后端存储；清除浏览器数据会删除本地简历。

## 项目结构

```text
src/
├── components/
│   ├── common/          # 头像上传、图片裁剪、免责声明弹窗
│   ├── layout/          # 顶部导航与路由出口
│   ├── resume/          # 章节排序、各章节编辑器
│   ├── settings/        # 设计工作室样式面板
│   └── templates/       # 模板缩略图预览
├── composables/         # useResumeExport、useResumeWorkspace
├── domain/              # 简历数据结构、归一化、校验
├── router/              # 路由与页面标题
├── services/            # 导出服务（PDF 打印 / Word）
├── stores/              # resume（简历数据）、style（样式设置）、settings（应用与 AI 设置）
├── templates/           # 模板注册表、分类、校验器、模板组件
├── utils/               # AI 服务、IndexedDB、打印、Word 导出、样式工具
└── views/               # 首页编辑器、设计工作室、AI 助手、模板中心、设置、关于
```

更详细的模块边界与数据流见 [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)，后续计划见 [docs/ROADMAP.md](./docs/ROADMAP.md)。

## 新增模板

```bash
npm run create:template -- --id my-template --name 我的模板 --category professional --suitable-for 前端,产品,运营
npm run check:templates
```

新模板默认生成一个复用 `BaseResumeTemplate` 的薄壳组件，只需在组件内编写自己的 scoped CSS（通过 `:deep(.template-page)`、`:deep(.section-title)` 等选择器覆盖样式，不要带模板类前缀）。模板规范见 [docs/ROADMAP.md](./docs/ROADMAP.md#模板规范)。

## 部署

- **Vercel**：`vercel.json` 已配置构建命令与 SPA 重写。
- **Netlify**：`netlify.toml` 已配置。
- **GitHub Pages**：`npm run deploy` 会构建并推送到 `gh-pages` 分支。
- **Docker**：`Dockerfile` + `docker-compose.yml` + `nginx.conf`。

## 许可证

MIT
