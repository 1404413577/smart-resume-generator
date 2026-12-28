import { defineStore } from 'pinia'
import { ref, computed, watch, nextTick } from 'vue'
import {
  saveResumeToDB,
  getResumeById,
  getResumeList,
  updateResumeMeta,
  deleteResumeFromDB,
  saveResumeVersion,
  getResumeVersions,
  getResumeVersion,
  deleteResumeVersion,
  pruneResumeVersions,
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

const TEMPLATE_IDS = ['modern', 'classic', 'compact', 'executive', 'academic', 'ats-clean', 'timeline', 'portrait-column', 'editorial', 'tech-grid']
const normalizeTemplateId = (templateId) => TEMPLATE_IDS.includes(templateId) ? templateId : 'modern'

const DEFAULT_SAVE_INTERVAL_MS = 5000
const SNAPSHOT_INTERVAL_MS = 5 * 60 * 1000
const MAX_VERSIONS = 20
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
  const resumeName = ref('')
  const resumeList = ref([])
  const versionList = ref([])
  const isLoadingVersions = ref(false)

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

  const currentResumeTitle = computed(() => {
    return resumeName.value.trim() || resumeData.value.personalInfo?.name?.trim() || '未命名简历'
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
  let suppressSave = false
  let isDirty = false
  let lastSnapshotAt = 0

  const persistLegacyFallback = () => {
    try {
      localStorage.setItem('resumeData', JSON.stringify(resumeData.value))
      localStorage.setItem('selectedTemplate', selectedTemplate.value)
      localStorage.setItem('sectionOrder', JSON.stringify(sectionOrder.value))
    } catch (error) {
      console.warn('写入本地兜底存储失败:', error)
    }
  }

  const refreshResumeList = async () => {
    try {
      resumeList.value = await getResumeList()
    } catch (error) {
      console.warn('刷新简历列表失败:', error)
    }
    return resumeList.value
  }

  const updateResumeListEntry = (id, now) => {
    if (!id) return
    const entry = {
      id,
      name: currentResumeTitle.value,
      updatedAt: now,
      template: selectedTemplate.value,
      sectionOrder: [...sectionOrder.value]
    }
    const index = resumeList.value.findIndex(item => item.id === id)
    if (index >= 0) {
      resumeList.value.splice(index, 1, {
        ...resumeList.value[index],
        ...entry,
        createdAt: resumeList.value[index].createdAt || now
      })
    } else {
      resumeList.value.unshift({ ...entry, createdAt: now })
    }
  }

  const maybeCreateSnapshot = async () => {
    if (!currentResumeId.value) return
    const now = Date.now()
    if (lastSnapshotAt && now - lastSnapshotAt < SNAPSHOT_INTERVAL_MS) return
    try {
      await saveResumeVersion(currentResumeId.value, resumeData.value, {
        label: '自动保存',
        name: currentResumeTitle.value,
        template: selectedTemplate.value,
        sectionOrder: [...sectionOrder.value]
      })
      lastSnapshotAt = now
      await pruneResumeVersions(currentResumeId.value, MAX_VERSIONS)
    } catch (error) {
      console.warn('保存版本快照失败:', error)
    }
  }

  const persistData = async (options = {}) => {
    if (!isDataLoaded.value) return false
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    pendingSave = false
    try {
      const id = await saveResumeToDB(resumeData.value, currentResumeId.value, {
        name: currentResumeTitle.value,
        template: selectedTemplate.value,
        sectionOrder: [...sectionOrder.value]
      })
      if (!currentResumeId.value) {
        currentResumeId.value = id
      }

      await Promise.all([
        saveSettings('selectedTemplate', selectedTemplate.value),
        saveSettings('sectionOrder', sectionOrder.value),
        saveSettings('currentResumeId', currentResumeId.value)
      ])

      const now = Date.now()
      updateResumeListEntry(currentResumeId.value, now)
      lastSaveTime.value = new Date()
      isDirty = false
      if (!options.skipSnapshot) {
        await maybeCreateSnapshot()
      }
      return true
    } catch (error) {
      console.error('持久化数据失败:', error)
      persistLegacyFallback()
      return false
    }
  }

  const scheduleSave = () => {
    if (!isDataLoaded.value || !isAutoSaveEnabled.value || suppressSave) return
    pendingSave = true
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = null
      persistData()
    }, saveIntervalMs.value)
  }

  const flushPendingSave = async (force = false) => {
    if (saveTimer) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    if (!isDataLoaded.value) return false
    if (force === true) {
      if (!isDirty && !pendingSave) return false
      return persistData()
    }
    if (!pendingSave || !isAutoSaveEnabled.value) return false
    return persistData()
  }

  const saveBeforeSwitch = async () => {
    if (isDataLoaded.value && (isDirty || pendingSave)) {
      await flushPendingSave(true)
    }
  }

  // 监听所有核心状态，实现实时保存
  watch(
    [resumeData, selectedTemplate, sectionOrder],
    () => {
      if (suppressSave) return
      isDirty = true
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

  const applyResumeRecord = (record, fallback = {}) => {
    resumeData.value = normalizeResumeData(record.data)
    currentResumeId.value = record.id
    const personalName = record.data?.personalInfo?.name?.trim() || ''
    resumeName.value = record.name && record.name !== '未命名简历' && record.name !== personalName
      ? record.name
      : ''
    if (record.template) {
      selectedTemplate.value = normalizeTemplateId(record.template)
    } else if (fallback.template) {
      selectedTemplate.value = normalizeTemplateId(fallback.template)
    }
    if (Array.isArray(record.sectionOrder)) {
      sectionOrder.value = normalizeSectionOrder(record.sectionOrder)
    } else if (Array.isArray(fallback.sectionOrder)) {
      sectionOrder.value = normalizeSectionOrder(fallback.sectionOrder)
    }
    isDirty = false
    lastSnapshotAt = 0
  }

  const loadResumeRecord = async (id) => {
    const record = await getResumeById(id)
    if (!record) return false
    const fallback = {
      template: await getSettings('selectedTemplate'),
      sectionOrder: await getSettings('sectionOrder')
    }
    suppressSave = true
    applyResumeRecord(record, fallback)
    await nextTick()
    suppressSave = false
    await saveSettings('currentResumeId', record.id)
    return true
  }

  const switchResume = async (id) => {
    if (!id || id === currentResumeId.value) return true
    await saveBeforeSwitch()
    const loaded = await loadResumeRecord(id)
    if (loaded) {
      await refreshResumeList()
    }
    return loaded
  }

  const createNewResume = async (name = '') => {
    await saveBeforeSwitch()
    const id = await saveResumeToDB(createEmptyResumeData(), null, {
      name: name || '未命名简历',
      template: selectedTemplate.value,
      sectionOrder: [...DEFAULT_SECTION_ORDER]
    })
    await loadResumeRecord(id)
    await refreshResumeList()
    return id
  }

  const duplicateResume = async (id = currentResumeId.value) => {
    if (!id) return null
    if (id === currentResumeId.value) {
      await saveBeforeSwitch()
    }
    const source = await getResumeById(id)
    if (!source) return null
    const newId = await saveResumeToDB(source.data, null, {
      name: `${source.name || '未命名简历'} 副本`,
      template: source.template || selectedTemplate.value,
      sectionOrder: source.sectionOrder || [...sectionOrder.value]
    })
    await loadResumeRecord(newId)
    await refreshResumeList()
    return newId
  }

  const renameResume = async (id, name) => {
    const nextName = String(name || '').trim()
    if (!id || !nextName) return false
    const updated = await updateResumeMeta(id, { name: nextName })
    if (!updated) return false
    if (id === currentResumeId.value) {
      resumeName.value = nextName
    }
    await refreshResumeList()
    return true
  }

  const deleteResume = async (id = currentResumeId.value) => {
    if (!id) return false
    const deletingCurrent = id === currentResumeId.value
    if (deletingCurrent) {
      await saveBeforeSwitch()
    }
    await deleteResumeFromDB(id)
    await refreshResumeList()
    if (!deletingCurrent) return true

    const next = resumeList.value[0]
    if (next) {
      await loadResumeRecord(next.id)
      return true
    }

    const newId = await saveResumeToDB(createEmptyResumeData(), null, {
      name: '未命名简历',
      template: selectedTemplate.value,
      sectionOrder: [...DEFAULT_SECTION_ORDER]
    })
    await loadResumeRecord(newId)
    await refreshResumeList()
    return true
  }

  const loadVersions = async (resumeId = currentResumeId.value) => {
    if (!resumeId) {
      versionList.value = []
      return []
    }
    isLoadingVersions.value = true
    try {
      versionList.value = await getResumeVersions(resumeId, MAX_VERSIONS)
    } catch (error) {
      console.warn('加载历史版本失败:', error)
      versionList.value = []
    } finally {
      isLoadingVersions.value = false
    }
    return versionList.value
  }

  const createVersionSnapshot = async (label = '手动保存') => {
    if (!isDataLoaded.value) return false
    if (!currentResumeId.value) {
      const saved = await persistData({ skipSnapshot: true })
      if (!saved || !currentResumeId.value) return false
    }
    try {
      await saveResumeVersion(currentResumeId.value, resumeData.value, {
        label,
        name: currentResumeTitle.value,
        template: selectedTemplate.value,
        sectionOrder: [...sectionOrder.value]
      })
      lastSnapshotAt = Date.now()
      await pruneResumeVersions(currentResumeId.value, MAX_VERSIONS)
      await loadVersions()
      return true
    } catch (error) {
      console.error('保存历史版本失败:', error)
      return false
    }
  }

  const restoreVersion = async (versionId) => {
    if (!versionId || !currentResumeId.value) return false
    const version = await getResumeVersion(versionId)
    if (!version) return false
    try {
      await saveResumeVersion(currentResumeId.value, resumeData.value, {
        label: '恢复前自动备份',
        name: currentResumeTitle.value,
        template: selectedTemplate.value,
        sectionOrder: [...sectionOrder.value]
      })
      suppressSave = true
      resumeData.value = normalizeResumeData(version.data)
      if (version.template) selectedTemplate.value = normalizeTemplateId(version.template)
      if (Array.isArray(version.sectionOrder)) sectionOrder.value = normalizeSectionOrder(version.sectionOrder)
      await nextTick()
      suppressSave = false
      lastSnapshotAt = Date.now()
      await persistData({ skipSnapshot: true })
      await pruneResumeVersions(currentResumeId.value, MAX_VERSIONS)
      await loadVersions()
      return true
    } catch (error) {
      suppressSave = false
      console.error('恢复历史版本失败:', error)
      return false
    }
  }

  const deleteVersion = async (versionId) => {
    if (!versionId) return false
    try {
      await deleteResumeVersion(versionId)
      await loadVersions()
      return true
    } catch (error) {
      console.error('删除历史版本失败:', error)
      return false
    }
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
    if (currentResumeId.value) {
      try {
        await saveResumeVersion(currentResumeId.value, resumeData.value, {
          label: '导入前自动备份',
          name: currentResumeTitle.value,
          template: selectedTemplate.value,
          sectionOrder: [...sectionOrder.value]
        })
      } catch (error) {
        console.warn('导入前备份失败:', error)
      }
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
      const savedResumes = await getResumeList()
      resumeList.value = savedResumes
      const savedId = await getSettings('currentResumeId')

      if (savedResumes.length > 0) {
        const targetId = savedId && savedResumes.some(item => item.id === savedId)
          ? savedId
          : savedResumes[0].id
        const resume = await getResumeById(targetId) || await getResumeById(savedResumes[0].id)
        if (resume) {
          const fallback = {
            template: await getSettings('selectedTemplate'),
            sectionOrder: await getSettings('sectionOrder')
          }
          suppressSave = true
          applyResumeRecord(resume, fallback)
          await nextTick()
          suppressSave = false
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
      window.addEventListener('beforeunload', () => flushPendingSave())
      window.addEventListener('pagehide', () => flushPendingSave())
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
    resumeName,
    resumeList,
    versionList,
    isLoadingVersions,
    sectionOrder,
    sectionConfig,

    // 计算属性
    hasResumeData,
    currentResumeTitle,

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
    refreshResumeList,
    switchResume,
    createNewResume,
    duplicateResume,
    renameResume,
    deleteResume,
    loadVersions,
    createVersionSnapshot,
    restoreVersion,
    deleteVersion,
    init
  }
})
