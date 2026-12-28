import { ref, shallowRef, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Document,
  User,
  Briefcase,
  School,
  Star,
  FolderOpened,
  Brush,
  MagicStick,
  Aim
} from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'
import { useWindowSize } from '@vueuse/core'

export const RESUME_MODULES = [
  { id: 'personalInfo', name: '个人信息', icon: User, description: '联系方式、头像和目标职位' },
  { id: 'summary', name: '个人简介', icon: Document, description: '用简短段落说明经验和优势' },
  { id: 'workExperience', name: '工作经历', icon: Briefcase, description: '公司、职位、职责和可量化成果' },
  { id: 'education', name: '教育背景', icon: School, description: '学校、专业、学历和补充信息' },
  { id: 'skills', name: '技能特长', icon: Star, description: '按类别整理专业技能和熟练程度' },
  { id: 'projects', name: '项目经历', icon: FolderOpened, description: '项目背景、技术栈和个人贡献' },
  { id: 'certifications', name: '证书获得', icon: Document, description: '证书名称、分数和获取日期' }
]

export const WORKSPACE_LINKS = [
  { path: '/design', name: '设计与样式', description: '模板配色', icon: Brush },
  { path: '/ai-assistant', name: 'AI助手', description: '内容优化', icon: MagicStick },
  { path: '/jd-match', name: 'JD匹配', description: 'ATS 检查', icon: Aim }
]

const INITIAL_SUGGESTIONS = [
  { id: 1, title: '完善个人信息', description: '添加联系方式和基本信息', icon: User, action: 'personalInfo' },
  { id: 2, title: '补充工作经历', description: '添加职位、公司和主要成就', icon: Briefcase, action: 'workExperience' },
  { id: 3, title: '添加技能特长', description: '补充与目标职位相关的技能', icon: Star, action: 'skills' }
]

export function useResumeWorkspace() {
  const resumeStore = useResumeStore()
  const router = useRouter()
  const { width: windowWidth } = useWindowSize()

  const isMobile = computed(() => windowWidth.value <= 768)
  const mobileActiveTab = ref('edit')
  const activeModule = ref('personalInfo')
  const previewScale = ref(0.8)
  const expandedSections = ref({ content: true })
  const resumeSuggestions = shallowRef(INITIAL_SUGGESTIONS)

  const getModuleStatus = (moduleId) => {
    const data = resumeStore.resumeData
    switch (moduleId) {
      case 'personalInfo':
        return data.personalInfo?.name ? '已填写' : '未填写'
      case 'summary':
        return data.summary ? '已填写' : '未填写'
      case 'workExperience':
        return data.workExperience?.length ? `${data.workExperience.length}项` : '未填写'
      case 'education':
        return data.education?.length ? `${data.education.length}项` : '未填写'
      case 'skills':
        return data.skills?.length ? `${data.skills.length}项` : '未填写'
      case 'projects':
        return data.projects?.length ? `${data.projects.length}项` : '未填写'
      case 'certifications':
        return data.certifications?.length ? `${data.certifications.length}项` : '未填写'
      default:
        return '未填写'
    }
  }

  const completedModuleCount = computed(() => {
    return RESUME_MODULES.filter(module => getModuleStatus(module.id) !== '未填写').length
  })

  const currentModule = computed(() => {
    return RESUME_MODULES.find(module => module.id === activeModule.value) || RESUME_MODULES[0]
  })

  const toggleSection = (section) => {
    expandedSections.value[section] = !expandedSections.value[section]
  }

  const handleModuleChange = (moduleId) => {
    activeModule.value = moduleId
    if (isMobile.value) {
      mobileActiveTab.value = 'edit'
    }
  }

  const handleWorkspaceLink = (path) => {
    router.push(path)
  }

  const handleSuggestion = (suggestion) => {
    switch (suggestion.action) {
      case 'personalInfo':
        activeModule.value = 'personalInfo'
        ElMessage.info('请完善个人信息')
        break
      case 'workExperience':
        activeModule.value = 'workExperience'
        ElMessage.info('请补充工作经历')
        break
      case 'skills':
        activeModule.value = 'skills'
        ElMessage.info('请补充技能特长')
        break
      default:
        ElMessage.info('请继续完善简历内容')
    }
  }

  const updateResumeSuggestions = () => {
    const recommendations = []
    const data = resumeStore.resumeData

    if (!data.personalInfo.name || !data.personalInfo.email) {
      recommendations.push({
        id: 1,
        title: '完善个人信息',
        description: '添加姓名、邮箱等基本信息',
        icon: User,
        action: 'personalInfo'
      })
    }

    if (!data.workExperience?.length) {
      recommendations.push({
        id: 2,
        title: '添加工作经历',
        description: '添加您的工作经验',
        icon: Briefcase,
        action: 'workExperience'
      })
    }

    if (!data.skills?.length) {
      recommendations.push({
        id: 4,
        title: '添加技能特长',
        description: '展示您的专业技能',
        icon: Star,
        action: 'skills'
      })
    }

    resumeSuggestions.value = recommendations.slice(0, 3)
  }

  const zoomIn = () => {
    if (previewScale.value < 1.5) {
      previewScale.value = Math.min(1.5, previewScale.value + 0.1)
    }
  }

  const zoomOut = () => {
    if (previewScale.value > 0.5) {
      previewScale.value = Math.max(0.5, previewScale.value - 0.1)
    }
  }

  const resetZoom = () => {
    previewScale.value = 1
  }

  onMounted(updateResumeSuggestions)

  watch(
    () => resumeStore.resumeData,
    () => updateResumeSuggestions(),
    { deep: true }
  )

  return {
    isMobile,
    mobileActiveTab,
    activeModule,
    previewScale,
    expandedSections,
    resumeSuggestions,
    completedModuleCount,
    currentModule,
    getModuleStatus,
    toggleSection,
    handleModuleChange,
    handleWorkspaceLink,
    handleSuggestion,
    updateResumeSuggestions,
    zoomIn,
    zoomOut,
    resetZoom
  }
}
