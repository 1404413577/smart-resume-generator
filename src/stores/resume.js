import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import {
  saveResumeToDB,
  getResumeById,
  getAllResumes,
  saveSettings,
  getSettings
} from '@utils/db'
import { PHOTO_POSITIONS, DEFAULT_SECTION_ORDER, createEmptyResumeData } from '@/domain/resumeSchema'
import { normalizeResumeData } from '@/domain/resumeNormalizer'
import { validateResumeData } from '@/domain/resumeValidator'
import { useSettingsStore } from '@stores/settings'

// 生成唯一 ID，避免 Date.now() 在高频调用时的冲突
let _idCounter = 0
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${(++_idCounter).toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

const TEMPLATE_IDS = ['modern', 'classic', 'compact', 'executive', 'academic', 'ats-clean', 'timeline', 'portrait-column']
const normalizeTemplateId = (templateId) => TEMPLATE_IDS.includes(templateId) ? templateId : 'modern'

const DEFAULT_SAVE_INTERVAL_MS = 5000
const LEGACY_STORAGE_KEYS = ['resumeData', 'resume_photo', 'selectedTemplate', 'templateSettings', 'sectionOrder']
const AI_SECTION_KEYS = ['personalInfo', 'summary', 'workExperience', 'education', 'skills', 'projects', 'certifications', 'languages']

export const useResumeStore = defineStore('resume', () => {
  // 状态
  const resumeData = ref(createEmptyResumeData())

  const selectedTemplate = ref('modern')
  const lastSaveTime = ref(null)
  const isAutoSaveEnabled = ref(true)
  const saveIntervalMs = ref(DEFAULT_SAVE_INTERVAL_MS)
  const currentResumeId = ref(null)
  const isDataLoaded = ref(false)

  // 章节排序设置
  const sectionOrder = ref([...DEFAULT_SECTION_ORDER])

  // 章节配置信息
  const sectionConfig = ref({
    personalInfo: { name: '个人信息', icon: '👤', visible: true },
    summary: { name: '个人简介', icon: '📝', visible: true },
    education: { name: '教育背景', icon: '🎓', visible: true },
    workExperience: { name: '工作经历', icon: '💼', visible: true },
    skills: { name: '技能特长', icon: '⚡', visible: true },
    projects: { name: '项目经历', icon: '🚀', visible: true },
    certifications: { name: '证书荣誉', icon: '🏅', visible: true },
    languages: { name: '语言能力', icon: '🌐', visible: true }
  })

  // 计算属性
  const hasResumeData = computed(() => {
    return !!(resumeData.value.personalInfo.name || resumeData.value.summary)
  })

  // 个人信息操作
  const updatePersonalInfo = (info) => {
    resumeData.value.personalInfo = { ...resumeData.value.personalInfo, ...info }
  }

  // 头像操作
  const updatePhoto = (photoData) => {
    resumeData.value.personalInfo.photo = photoData
  }

  const updatePhotoPosition = (position) => {
    resumeData.value.personalInfo.photoPosition = PHOTO_POSITIONS.includes(position) ? position : 'center'
  }

  const removePhoto = () => {
    resumeData.value.personalInfo.photo = ''
  }

  // 自定义字段操作
  const addCustomField = (field) => {
    const newField = {
      ...field,
      id: generateId()
    }
    resumeData.value.personalInfo.customFields.push(newField)
  }

  const updateCustomField = (id, updates) => {
    const index = resumeData.value.personalInfo.customFields.findIndex(field => field.id === id)
    if (index !== -1) {
      resumeData.value.personalInfo.customFields[index] = {
        ...resumeData.value.personalInfo.customFields[index],
        ...updates
      }
    }
  }

  const removeCustomField = (id) => {
    resumeData.value.personalInfo.customFields = resumeData.value.personalInfo.customFields.filter(field => field.id !== id)
  }

  const moveCustomField = (fromIndex, toIndex) => {
    const fields = [...resumeData.value.personalInfo.customFields]
    const [movedField] = fields.splice(fromIndex, 1)
    fields.splice(toIndex, 0, movedField)
    resumeData.value.personalInfo.customFields = fields
  }

  // 个人简介操作
  const updateSummary = (summary) => {
    resumeData.value.summary = summary
  }

  // 工作经历操作
  const addWorkExperience = (experience) => {
    const newExperience = {
      ...experience,
      id: generateId()
    }
    resumeData.value.workExperience.push(newExperience)
  }

  const updateWorkExperience = (id, updates) => {
    const index = resumeData.value.workExperience.findIndex(exp => exp.id === id)
    if (index !== -1) {
      resumeData.value.workExperience[index] = {
        ...resumeData.value.workExperience[index],
        ...updates
      }
    }
  }

  const removeWorkExperience = (id) => {
    resumeData.value.workExperience = resumeData.value.workExperience.filter(exp => exp.id !== id)
  }

  // 教育背景操作
  const addEducation = (education) => {
    const newEducation = {
      ...education,
      id: generateId()
    }
    resumeData.value.education.push(newEducation)
  }

  const updateEducation = (id, updates) => {
    const index = resumeData.value.education.findIndex(edu => edu.id === id)
    if (index !== -1) {
      resumeData.value.education[index] = {
        ...resumeData.value.education[index],
        ...updates
      }
    }
  }

  const removeEducation = (id) => {
    resumeData.value.education = resumeData.value.education.filter(edu => edu.id !== id)
  }

  // 技能操作
  const addSkill = (skill) => {
    const newSkill = {
      ...skill,
      id: generateId()
    }
    resumeData.value.skills.push(newSkill)
  }

  const removeSkill = (id) => {
    resumeData.value.skills = resumeData.value.skills.filter(skill => skill.id !== id)
  }

  // 项目经历操作
  const addProject = (project) => {
    const newProject = {
      ...project,
      id: generateId()
    }
    resumeData.value.projects.push(newProject)
  }

  const updateProject = (id, updates) => {
    const index = resumeData.value.projects.findIndex(proj => proj.id === id)
    if (index !== -1) {
      resumeData.value.projects[index] = {
        ...resumeData.value.projects[index],
        ...updates
      }
    }
  }

  const removeProject = (id) => {
    resumeData.value.projects = resumeData.value.projects.filter(proj => proj.id !== id)
  }

  // 证书操作
  const addCertification = (certification) => {
    const newCertification = {
      ...certification,
      id: generateId()
    }
    resumeData.value.certifications.push(newCertification)
  }

  const removeCertification = (id) => {
    resumeData.value.certifications = resumeData.value.certifications.filter(cert => cert.id !== id)
  }

  const updateCertification = (id, updates) => {
    const index = resumeData.value.certifications.findIndex(cert => cert.id === id)
    if (index !== -1) {
      resumeData.value.certifications[index] = {
        ...resumeData.value.certifications[index],
        ...updates
      }
    }
  }

  const normalizeSectionOrder = (order) => {
    const valid = Array.isArray(order) ? order.filter(key => key in sectionConfig.value) : []
    const merged = [...new Set([...valid, ...DEFAULT_SECTION_ORDER])]
    if (merged[0] !== 'personalInfo') {
      return ['personalInfo', ...merged.filter(key => key !== 'personalInfo')]
    }
    return merged
  }

  // 数据持久化：IndexedDB 为唯一数据源，localStorage 仅用于旧数据迁移与写入失败兜底
  let saveTimer = null
  let pendingSave = false
  let listenersBound = false

  const persistLegacyFallback = () => {
    try {
      localStorage.setItem('resumeData', JSON.stringify(resumeData.value))
      localStorage.setItem('selectedTemplate', selectedTemplate.value)
      localStorage.setItem('sectionOrder', JSON.stringify(sectionOrder.value))
    } catch (error) {
      console.warn('写入本地兜底存储失败:', error)
    }
  }

  const persistData = async () => {
    if (!isDataLoaded.value) return false
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    pendingSave = false
    try {
      const id = await saveResumeToDB(resumeData.value, currentResumeId.value)
      if (!currentResumeId.value) {
        currentResumeId.value = id
      }

      await Promise.all([
        saveSettings('selectedTemplate', selectedTemplate.value),
        saveSettings('sectionOrder', sectionOrder.value),
        saveSettings('currentResumeId', currentResumeId.value)
      ])

      lastSaveTime.value = new Date()
      return true
    } catch (error) {
      console.error('持久化数据失败:', error)
      persistLegacyFallback()
      return false
    }
  }

  const scheduleSave = () => {
    if (!isDataLoaded.value || !isAutoSaveEnabled.value) return
    pendingSave = true
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = null
      persistData()
    }, saveIntervalMs.value)
  }

  const flushPendingSave = async () => {
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    if (!pendingSave || !isDataLoaded.value) return false
    return persistData()
  }

  // 监听所有核心状态，实现实时保存
  watch(
    [resumeData, selectedTemplate, sectionOrder],
    () => {
      scheduleSave()
    },
    { deep: true }
  )

  const startAutoSave = () => {
    isAutoSaveEnabled.value = true
  }

  const stopAutoSave = () => {
    isAutoSaveEnabled.value = false
    pendingSave = false
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
  }

  const updateSettings = (updates = {}) => {
    if (typeof updates.autoSave === 'boolean') {
      if (updates.autoSave) {
        isAutoSaveEnabled.value = true
      } else {
        stopAutoSave()
      }
    }
    if (Number.isFinite(updates.saveInterval) && updates.saveInterval > 0) {
      saveIntervalMs.value = Math.max(1000, updates.saveInterval)
      if (pendingSave && isAutoSaveEnabled.value) scheduleSave()
    }
    if (isAutoSaveEnabled.value && isDataLoaded.value) scheduleSave()
  }

  const loadLegacyLocalStorage = () => {
    let found = false
    const saved = localStorage.getItem('resumeData')
    if (saved) {
      try {
        resumeData.value = normalizeResumeData(JSON.parse(saved))
        found = true
      } catch (error) {
        console.error('加载本地数据失败:', error)
      }
    }

    // 旧版本单独保存头像数据
    const savedPhoto = localStorage.getItem('resume_photo')
    if (savedPhoto) {
      resumeData.value.personalInfo.photo = savedPhoto
      found = true
    }

    const savedTemplate = localStorage.getItem('selectedTemplate')
    if (savedTemplate) {
      selectedTemplate.value = normalizeTemplateId(savedTemplate)
      found = true
    }

    const savedSectionOrder = localStorage.getItem('sectionOrder')
    if (savedSectionOrder) {
      try {
        const parsed = JSON.parse(savedSectionOrder)
        if (Array.isArray(parsed)) {
          sectionOrder.value = normalizeSectionOrder(parsed)
          found = true
        }
      } catch (error) {
        console.error('加载章节排序设置失败:', error)
      }
    }

    return found
  }

  const clearLegacyLocalStorage = () => {
    LEGACY_STORAGE_KEYS.forEach(key => {
      try {
        localStorage.removeItem(key)
      } catch {
        // 忽略清理失败
      }
    })
  }

  // 应用模板（用于模板选择功能）
  const applyTemplate = (templateId) => {
    selectedTemplate.value = normalizeTemplateId(templateId)
    return true
  }

  // 章节排序方法
  const updateSectionOrder = (newOrder) => {
    sectionOrder.value = normalizeSectionOrder(newOrder)
    return persistData()
  }

  // 导入简历 JSON 备份
  const importResumeData = async (data) => {
    const validation = validateResumeData(data)
    if (!validation.valid) {
      return { ok: false, errors: validation.errors, warnings: validation.warnings }
    }
    resumeData.value = normalizeResumeData(data)
    await persistData()
    return { ok: true, errors: [], warnings: validation.warnings }
  }

  // 应用 AI 生成的章节内容
  const applySectionContent = (section, content) => {
    if (!AI_SECTION_KEYS.includes(section) || content == null) return false

    if (section === 'summary') {
      const text = typeof content === 'string'
        ? content
        : content.summary || content.content || ''
      if (!text) return false
      resumeData.value.summary = String(text)
      return true
    }

    if (section === 'personalInfo') {
      if (typeof content !== 'object' || Array.isArray(content)) return false
      resumeData.value = normalizeResumeData({
        ...resumeData.value,
        personalInfo: { ...resumeData.value.personalInfo, ...content }
      })
      return true
    }

    const list = Array.isArray(content)
      ? content
      : (Array.isArray(content?.items) ? content.items : null)
    if (!list) return false

    resumeData.value = normalizeResumeData({
      ...resumeData.value,
      [section]: list
    })
    return true
  }

  /**
   * 加载数据（核心逻辑）
   */
  const loadData = async () => {
    try {
      // 1. 尝试从 IndexedDB 加载
      const savedResumes = await getAllResumes()
      const savedId = await getSettings('currentResumeId')

      if (savedResumes.length > 0) {
        const targetId = savedId || savedResumes[0].id
        const resume = await getResumeById(targetId) || await getResumeById(savedResumes[0].id)
        if (resume) {
          resumeData.value = normalizeResumeData(resume.data)
          currentResumeId.value = resume.id

          const st = await getSettings('selectedTemplate')
          if (st) selectedTemplate.value = normalizeTemplateId(st)

          const so = await getSettings('sectionOrder')
          if (Array.isArray(so)) sectionOrder.value = normalizeSectionOrder(so)

          clearLegacyLocalStorage()
          isDataLoaded.value = true
          return
        }
      }

      // 2. 如果 IndexedDB 没有数据，则尝试从 localStorage 迁移
      const migrated = loadLegacyLocalStorage()
      isDataLoaded.value = true

      if (migrated) {
        const saved = await persistData()
        if (saved) {
          clearLegacyLocalStorage()
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      // 兜底方案：尝试从 localStorage 加载
      loadLegacyLocalStorage()
      isDataLoaded.value = true
    }
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushPendingSave()
    }
  }

  // 初始化
  const init = async () => {
    await loadData()

    try {
      const settingsStore = useSettingsStore()
      settingsStore.loadSettings()
      isAutoSaveEnabled.value = settingsStore.settings.autoSave !== false
      const intervalSeconds = Number(settingsStore.settings.saveInterval)
      saveIntervalMs.value = Number.isFinite(intervalSeconds) && intervalSeconds > 0
        ? intervalSeconds * 1000
        : DEFAULT_SAVE_INTERVAL_MS
    } catch (error) {
      console.warn('加载自动保存设置失败，使用默认值:', error)
      isAutoSaveEnabled.value = true
      saveIntervalMs.value = DEFAULT_SAVE_INTERVAL_MS
    }

    if (typeof window !== 'undefined' && !listenersBound) {
      listenersBound = true
      window.addEventListener('beforeunload', flushPendingSave)
      window.addEventListener('pagehide', flushPendingSave)
      document.addEventListener('visibilitychange', handleVisibilityChange)
    }
  }

  return {
    // 状态
    resumeData,
    selectedTemplate,
    lastSaveTime,
    isAutoSaveEnabled,
    saveIntervalMs,
    currentResumeId,
    isDataLoaded,
    sectionOrder,
    sectionConfig,

    // 计算属性
    hasResumeData,

    // 方法
    updatePersonalInfo,
    updatePhoto,
    updatePhotoPosition,
    removePhoto,
    addCustomField,
    updateCustomField,
    removeCustomField,
    moveCustomField,
    updateSummary,
    addWorkExperience,
    updateWorkExperience,
    removeWorkExperience,
    addEducation,
    updateEducation,
    removeEducation,
    addSkill,
    removeSkill,
    addProject,
    updateProject,
    removeProject,
    addCertification,
    updateCertification,
    removeCertification,
    applyTemplate,
    updateSectionOrder,
    importResumeData,
    applySectionContent,
    startAutoSave,
    stopAutoSave,
    updateSettings,
    flushPendingSave,
    init
  }
})
