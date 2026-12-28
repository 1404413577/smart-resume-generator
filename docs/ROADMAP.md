# 路线图

本文档记录已完成的重构、下一步计划和明确不做的事情。原则：优先服务「编辑 → 预览 → 导出 → 本地保存 → AI 润色」主链路，不再堆叠低闭环入口。

## 已完成

### Phase 0：仓库治理

- 默认分支切换到 `master`，删除已合并的旧分支（`contrib/volunteer-contributions`、`feature/*`、`fix/*`、`release/v1.0`），保留 `gh-pages`。
- README 重写；`docs/` 合并为 `ARCHITECTURE.md` + `ROADMAP.md`。

### Phase 1：精简

- 移除浏览器本地模型（`@mlc-ai/web-llm`、`@xenova/transformers`）与独立 Ollama 实现，AI 只保留 OpenAI 兼容 + Gemini。
- 移除 canvas PDF（`jspdf`、`html2canvas`），PDF 统一走浏览器打印。
- 移除 Word 模板上传（`docxtemplater`、`pizzip`），保留 `docx` 程序化导出并按需加载。
- 删除死代码：`ResumePreview.vue`、`DynamicStyles.vue`、`useSEO`/`seoConfig`/sitemap、`useFontOptimizer`、未接入的多页预览、`UnifiedResumeTemplate`、`templateVariants`。
- 样式变量统一为 `--tpl-*`；移除未使用的 `decoration`、`layout.columns`、主题预设。
- 模板 16 → 8（Phase 4 新增 2 套后为 10）；模板校验脚本去掉不存在的 `preview` 图片与 variants 校验。
- 补齐未注册的 Element Plus 组件，修复首页建议图标的响应式警告。

### Phase 2：结构拆分与质量护栏

- `resumeStore` 拆出 `styleStore`（全局样式设置与持久化），`resumeStore` 只负责简历数据与持久化。
- `HomeView` 拆为侧栏、编辑区、预览区组件 + composable。
- `aiService` 拆出 `aiClient`（引擎调用）；后续清理未使用的业务函数与 `CAREER_TEMPLATES`。
- 新增 Vitest 测试（领域模型、模板校验、导出服务、store）与 GitHub Actions CI（`check:templates` + `test` + `build`）。

### Phase 3：收口与测试

- 清理 AI 死代码：移除未使用的业务函数、`CAREER_TEMPLATES`、`AIService.generateSummary/polishText`；AI 助手补齐对话历史持久化、历史侧栏开关、`resumeContent` 一键应用到简历。
- `resumeStore` 持久化收敛为 IndexedDB 单写，localStorage 仅用于旧数据迁移与写入失败兜底；自动保存开关与间隔真正生效，页面隐藏/卸载时立即落盘；清理未使用的 store 状态与方法。
- 抽取 `src/templates/templateHelpers.js`，三个完整模板共用 CSS 变量计算与格式化逻辑；`TemplatePreview` 复用 `src/data.js` 示例数据。
- 新增 `resumeStore` 测试（加载、迁移、自动保存、应用 AI 章节、兜底）与模板渲染/样式回归测试。
- 清理未使用的 Element Plus 组件与全局图标注册，删除死文件 `responsive.css` 和失效的 Vite CSS Modules 配置；设置页新增简历 JSON 导出/导入备份，About 页同步最新实现说明。

### Phase 4：产品能力（第一批）

- **导出前检查与失败诊断**：检查姓名/联系方式缺失、空章节、头像体积和内容分页风险，问题可点击跳转到对应模块；PDF/Word 导出失败时给出针对性诊断建议。
- **多简历管理**：支持新建、切换、重命名、复制、删除多份简历，IndexedDB 按 `resumeId` 管理，并保留每份简历的模板与章节顺序。
- **版本历史**：自动保存快照（5 分钟节流，最多保留 20 个），支持手动保存、恢复和删除；恢复前自动备份当前内容。
- **JD 匹配与 ATS 检查**：粘贴岗位描述，在本地提取关键词并分析覆盖率、缺失关键词、ATS 检查项和修改建议。
- **新增模板**：新增「杂志编辑」（衬线标题、编号章节、杂志留白）和「技术网格」（深色技术页眉、网格背景、等宽字体）两套模板，模板总数达到 10 套。

## 下一步（Phase 4：产品能力后续）

按投入产出排序：

1. **AI 润色入口标准化**：各编辑器统一「生成 / 润色 / 压缩」入口，prompt 集中到 `src/utils/ai/prompts.js`，结果先预览再写入。
2. **模板收藏与预设**：收藏常用模板、保存自定义配色方案。
3. **AI 增强 JD 分析**：在本地关键词匹配基础上，可选调用用户配置的 AI 服务生成更细的岗位匹配建议。

## 明确不做

- 浏览器本地大模型（WebLLM / Transformers.js）：体积大、安装依赖重、效果不稳定。
- 云同步 / 在线账号系统：没有后端协议前不展示入口。
- 模板商城、复杂自由拖拽布局编辑器。
- 水印、图片导出、半成品多语言切换。
- 反调试 / 防复制脚本。

## 模板规范

新增模板时遵循以下约定：

1. **默认薄壳**：复用 `BaseResumeTemplate`，只写自己的 scoped CSS（使用 `:deep(.template-page)`、`:deep(.section-title)` 等选择器，不要带模板类前缀）。只有真实双栏、时间轴、作品集等强差异布局才写完整组件。
2. **注册表字段**：`name`（2–8 字）、`component`（引用 `templates` 映射）、`description`（1–36 字）、`category`（必须在 `templateCategories` 中）、`features`（3–5 项）、`suitableFor`（3–5 项）；固定布局加 `fixedLayout: true`。
3. **样式变量**：只使用 `--tpl-*`，不新增全局变量体系；颜色、字号、间距、页边距都应随 styleStore 实时变化。
4. **打印友好**：A4 宽度 210mm，避免固定高度截断内容；章节块使用 `break-inside: avoid`；不依赖背景图表达关键信息。
5. **内容完整**：覆盖个人信息、简介、工作经历、教育、技能、项目、证书、语言；空字段不渲染占位符。
6. **验收**：`npm run check:templates`、`npm run test`、`npm run build` 通过；在模板中心、首页预览、设计工作室和打印预览中检查效果。

## 工程约定

- 新功能先确认是否服务核心链路；不服务则进入 backlog。
- 所有外部数据（AI 返回、导入 JSON）先经过 `normalizeResumeData`。
- 不引入第二套导出、分页或样式方案。
- 提交前运行 `npm run check:templates && npm run test && npm run build`。
