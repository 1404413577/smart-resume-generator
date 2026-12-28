# 架构说明

本文档描述当前代码的实际结构、模块边界和数据流。产品定位见 [PRODUCT.md](../PRODUCT.md)。

## 1. 核心链路

```text
编辑（章节编辑器） → resumeStore（简历数据） → 实时预览（模板组件 + styleStore 样式）
        ↓                                              ↓
  自动保存（IndexedDB，localStorage 仅迁移/兜底）  导出（浏览器打印 PDF / docx Word）
        ↓
  AI 对话助手（aiService → OpenAI 兼容 / Gemini）
```

## 2. 目录与职责

```text
src/
├── main.js                 # 应用入口：Pinia、路由、Element Plus 按需注册、PWA
├── App.vue                 # 布局、免责声明、Ctrl+P 打印快捷键、store 初始化
├── router/index.js         # hash 路由、页面标题/描述、requiresResume 守卫
├── views/
│   ├── HomeView.vue        # 三栏编辑器容器：组合侧栏、编辑区、预览区与导出
│   ├── DesignView.vue      # 设计工作室：样式面板 + 预览 + 导出
│   ├── AIAssistantView.vue # 对话式 AI 助手
│   ├── TemplatesView.vue   # 模板中心：分类筛选、实时缩略图、应用模板
│   ├── SettingsView.vue    # 通用设置、AI 配置、数据管理
│   └── AboutView.vue / NotFoundView.vue
├── components/
│   ├── layout/AppLayout.vue
│   ├── common/             # AvatarUpload、ImageCropper、DisclaimerModal
│   ├── resume/             # WorkspaceSidebar、EditorPane、PreviewPane、SectionSortDialog、editors/*
│   ├── settings/StyleSettingsNew.vue
│   └── templates/TemplatePreview.vue
├── stores/
│   ├── resume.js           # 简历数据、模板选择、章节顺序、持久化
│   ├── style.js            # 全局样式设置（主题/字体/间距/版式/页面）
│   └── settings.js         # 应用设置 + AI 配置（localStorage）
├── data.js                 # 模板预览示例数据
├── domain/
│   ├── resumeSchema.js     # 空简历结构、章节 key、默认章节顺序、头像位置枚举
│   ├── resumeNormalizer.js # 补齐缺失字段、兼容历史字段名
│   └── resumeValidator.js  # 轻量校验 { valid, errors, warnings }
├── templates/
│   ├── index.js            # 模板注册表（10 套）与查询函数
│   ├── templateCategories.js
│   ├── templateHelpers.js  # 模板 CSS 变量、章节可见性/排序、日期与技能格式化
│   ├── validators/validateTemplateRegistry.js
│   └── components/         # BaseResumeTemplate + 10 个模板组件
├── services/exportService.js
├── composables/
│   ├── useResumeExport.js  # PDF / Word 导出状态与提示
│   └── useResumeWorkspace.js # 首页模块配置、建议、缩放与移动端 tab 状态
└── utils/
    ├── ai/                 # aiClient（引擎调用）、aiService（简历业务函数）、json
    ├── db.js               # Dexie：resumes / settings 表
    ├── pdf/browserPrint.js # window.print 封装
    └── word/exportDocx.js  # docx 生成
```

## 3. 状态与持久化

### resumeStore

- 持有 `resumeData`（结构由 `createEmptyResumeData()` 定义）、`selectedTemplate`、`sectionOrder`、`sectionConfig`、`currentResumeId`、`isDataLoaded`、`isAutoSaveEnabled`、`saveIntervalMs`。
- 所有数据变更通过 store 方法（`addWorkExperience`、`updateProject` 等），ID 使用 `crypto.randomUUID()`。
- 深度 `watch` 核心状态，按 `saveIntervalMs`（来自 settingsStore 的 `saveInterval`，默认 5 秒）防抖后 `persistData()`；页面隐藏/卸载时 `flushPendingSave()` 立即落盘。
  - 写入 IndexedDB：`resumes` 表保存完整简历，`settings` 表保存 `selectedTemplate`、`sectionOrder`、`currentResumeId`。
  - localStorage 仅在旧数据迁移时读取，以及 IndexedDB 写入失败时作为兜底；迁移成功后清理旧键。
- 启动时 `init()` → `loadData()`：优先读 IndexedDB；没有数据时从 localStorage 迁移并归一化；随后加载 settingsStore 的自动保存配置。
- `applySectionContent(section, content)` 用于把 AI 返回的章节内容归一化后写入简历。

### styleStore

- 持有 `globalSettings`：`theme`、`typography`、`spacing`、`layout`（`designStyle`、`sectionTitleStyle`、`densityPreset`、`alignment`、`columnGap`）、`pageSettings`。
- 通过 `updateGlobalSettings`、`updateTypographySetting`、`updateSpacingSetting`、`updatePageSetting`、`resetGlobalSettings` 修改。
- 持久化到 IndexedDB `settings` 表的 `globalSettings` 键，并同步 localStorage `globalSettings`；启动时 `init()` 加载并与默认值合并。

### settingsStore

- 持有应用设置与 AI 配置（`autoSave`、`saveInterval`、`aiEngine`、`aiApiKey`、`aiBaseUrl`、`aiModel`、`gemini*`）。
- 持久化到 localStorage `resumeBuilderSettings`；`aiClient` 通过 `getAiSettings()` 读取同一份配置。
- `autoSave` 与 `saveInterval`（默认 5 秒）由 `resumeStore.init()` 读取并生效。

## 4. 模板系统

- 每个模板是 `src/templates/components/` 下的独立组件，接收 `resumeData`、`templateId`、`renderMode`。
- 大多数模板是 `BaseResumeTemplate.vue` 的薄壳，只写自己的 scoped CSS；`TimelineTemplate`、`PortraitColumnTemplate` 是完整自定义布局。
- `BaseResumeTemplate`、`TimelineTemplate`、`PortraitColumnTemplate` 共用 `templateHelpers.js`：CSS 变量计算（`useTemplateTheme` / `buildTemplateVars`）、章节可见性与排序、日期区间、技能文本、联系方式整理。
- 薄壳模板的 scoped CSS 使用 `:deep(.template-page)`、`:deep(.section-title)` 等不带模板类前缀的选择器（作用域 id 在子组件根元素自身）。
- `TemplatePreview` 复用 `src/data.js` 的 `sampleResumeData`，不再内嵌示例数据。
- `templateRegistry` 是唯一元数据来源：`name`、`component`、`description`、`category`、`features`、`suitableFor`、`fixedLayout`。
- `npm run check:templates` 校验注册表：ID 格式与重复、必填字段、分类存在、组件映射存在、文案长度、features/suitableFor 数量。
- 新增模板使用 `npm run create:template`，默认生成薄壳组件并自动注册。

## 5. 样式体系

- 模板只消费 `--tpl-*` 变量（`--tpl-primary`、`--tpl-accent`、`--tpl-text`、`--tpl-bg`、`--tpl-border`、`--tpl-font`、`--tpl-base-size`、`--tpl-title-size`、`--tpl-line-height`、`--tpl-section-gap`、`--tpl-padding` 等），由 `BaseResumeTemplate` 根据 styleStore 计算。
- 版式类：`design-*`、`title-*`、`density-preset-*`、`align-*`。
- 打印样式：`src/styles/print.css` 负责隐藏 UI、还原布局外壳并设置 A4 分页；模板自身按 210mm 宽度与内边距排版。

## 6. 导出

- `exportService.exportResumePdf({ filename })` → `browserPrint.printResume` → `window.print()`，用户在打印对话框选择「另存为 PDF」。
- `exportService.exportResumeWord(resumeData, filename)` → 动态 `import('@utils/word/exportDocx')` → 生成 Blob 并下载。
- `useResumeExport` 管理导出 loading 与消息提示，供首页和设计工作室复用。
- 设置页支持导出/导入简历 JSON 备份：导入先经 `validateResumeData` 校验，再由 `resumeStore.importResumeData` 归一化并写入 IndexedDB。

## 7. AI 层

- `src/utils/ai/aiClient.js`：`DEFAULT_AI_SETTINGS`、`getAiSettings()`、`AIService`（`getConfigs`、`chatCompletion`、OpenAI 兼容 / Gemini 请求与 SSE 流式解析、超时与限流）。
- `src/utils/ai/aiService.js`：只保留 `generateConversationalResponse`（对话式简历助手）与 `checkAPIAvailability`；未使用的业务函数与 `CAREER_TEMPLATES` 已移除。
- AI 助手对话历史保存在 IndexedDB `settings` 表的 `aiChatHistory` 键；返回的 `resumeContent` 可通过「应用到简历」调用 `resumeStore.applySectionContent` 写入对应章节。
- 引擎只有两种：`online`（OpenAI 兼容，含 Ollama `/v1`）与 `gemini`。API Key 只存于用户浏览器 localStorage。

## 8. 构建与部署

- Vite 7 + `@vitejs/plugin-vue`，`base` 可通过 `VITE_BASE_PATH` 覆盖。
- 分包：`vue-vendor`（vue + pinia）、`element-plus`；路由页面懒加载；`docx` 导出按需加载。
- PWA：`vite-plugin-pwa` 自动更新，预缓存构建产物。
- 构建前 `scripts/prebuild-assets.js` 运行 `generate-icons.js` 生成图标与 manifest。
- 部署配置：`vercel.json`、`netlify.toml`、`Dockerfile` / `nginx.conf`、`gh-pages` 脚本。

## 9. 约定

- 所有外部输入（AI 返回、导入 JSON）先经过 `normalizeResumeData`。
- AI 对话内容通过 `renderSafeMessageHtml` 转义后再渲染，不直接信任模型输出。
- 模板样式只使用 `--tpl-*` 变量，不新增全局 CSS 变量体系。
- 新增依赖前先确认是否服务核心链路；避免引入第二套导出、分页或样式方案。
