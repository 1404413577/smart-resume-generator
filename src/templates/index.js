import { markRaw } from 'vue'
import ModernTemplate from './components/ModernTemplate.vue'
import ClassicTemplate from './components/ClassicTemplate.vue'
import CompactTemplate from './components/CompactTemplate.vue'
import ExecutiveTemplate from './components/ExecutiveTemplate.vue'
import AcademicTemplate from './components/AcademicTemplate.vue'
import AtsCleanTemplate from './components/AtsCleanTemplate.vue'
import TimelineTemplate from './components/TimelineTemplate.vue'
import PortraitColumnTemplate from './components/PortraitColumnTemplate.vue'
import EditorialTemplate from './components/EditorialTemplate.vue'
import TechGridTemplate from './components/TechGridTemplate.vue'
export { templateCategories } from './templateCategories'

const templates = {
  modern: markRaw(ModernTemplate),
  classic: markRaw(ClassicTemplate),
  compact: markRaw(CompactTemplate),
  executive: markRaw(ExecutiveTemplate),
  academic: markRaw(AcademicTemplate),
  'ats-clean': markRaw(AtsCleanTemplate),
  timeline: markRaw(TimelineTemplate),
  'portrait-column': markRaw(PortraitColumnTemplate),
  editorial: markRaw(EditorialTemplate),
  'tech-grid': markRaw(TechGridTemplate)
}

export const templateRegistry = {
  modern: {
    name: '现代单栏',
    component: templates.modern,
    description: '清晰克制的单栏职场模板，适合多数互联网、产品和运营岗位',
    category: 'professional',
    features: ['统一实时预览', '头像位置可控', '章节排序可控', '设计面板实时生效'],
    suitableFor: ['互联网', '产品经理', '运营', '通用岗位']
  },
  classic: {
    name: '经典单栏',
    component: templates.classic,
    description: '传统单栏结构，强调阅读稳定性和 ATS 友好',
    category: 'traditional',
    features: ['ATS友好', '单栏排版', '高可读性', '章节顺序可控'],
    suitableFor: ['传统行业', '校招', '行政', '通用岗位']
  },
  compact: {
    name: '紧凑高密度',
    component: templates.compact,
    description: '压缩间距的信息密集模板，适合内容较多的一页简历',
    category: 'minimalist',
    features: ['信息密度高', '留白克制', '导出友好', '实时样式控制'],
    suitableFor: ['技术岗', '项目经历丰富', '一页简历']
  },
  executive: {
    name: '高管商务',
    component: templates.executive,
    description: '顶部深色商务栏，适合管理岗位和高级职位',
    category: 'business',
    features: ['商务页眉', '成果导向', '正式稳重', '实时设计控制'],
    suitableFor: ['管理岗', '总监', '咨询顾问']
  },
  academic: {
    name: '学术简洁',
    component: templates.academic,
    description: '克制的学术排版，突出教育、项目和研究经历',
    category: 'academic',
    features: ['克制排版', '教育经历突出', '文本友好', '样式实时生效'],
    suitableFor: ['教师', '研究人员', '学生', '教育行业']
  },
  'ats-clean': {
    name: '清单极简',
    component: templates['ats-clean'],
    description: '黑白单栏，适合 ATS 和正式投递',
    category: 'minimalist',
    features: ['ATS友好', '黑白排版', '正文优先', '打印稳定'],
    suitableFor: ['校招', '行政', '财务', '通用岗位']
  },
  timeline: {
    name: '时间轴',
    component: templates.timeline,
    description: '时间轴成果优先模板，适合突出经历脉络和关键产出',
    category: 'professional',
    fixedLayout: true,
    features: ['时间轴经历', '成果扫读', '紧凑页眉', '打印稳定'],
    suitableFor: ['产品经理', '项目经理', '运营', '咨询顾问']
  },
  'portrait-column': {
    name: '头像栏',
    component: templates['portrait-column'],
    description: '头像自适应固定模板，有无头像均保持版式完整',
    category: 'business',
    fixedLayout: true,
    features: ['头像自适应', '固定双栏', '信息侧栏', '打印稳定'],
    suitableFor: ['管理岗', '销售', '顾问', '通用岗位']
  },
  editorial: {
    name: '杂志编辑',
    component: templates.editorial,
    description: '衬线标题与编号章节的杂志排版，强调阅读节奏和留白',
    category: 'editorial',
    features: ['衬线标题', '编号章节', '杂志留白', '实时样式控制'],
    suitableFor: ['内容运营', '品牌市场', '设计相关', '通用岗位']
  },
  'tech-grid': {
    name: '技术网格',
    component: templates['tech-grid'],
    description: '深色技术页眉与网格背景，适合研发、数据和工程岗位',
    category: 'technology',
    features: ['深色技术页眉', '网格背景', '等宽字体', '技能标签'],
    suitableFor: ['前端开发', '后端开发', '数据工程', '技术管理']
  }
}

export function getAllTemplates() {
  return Object.entries(templateRegistry).map(([id, template]) => ({
    id,
    ...template
  }))
}

export function getTemplatesByCategory(category) {
  return getAllTemplates().filter(template => template.category === category)
}

export const getTemplateById = (templateId) => templateRegistry[templateId] || templateRegistry.modern

export function getTemplate(templateId) {
  return templateRegistry[templateId] || templateRegistry.modern
}
