// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { nextTick } from 'vue'

const db = vi.hoisted(() => ({
  saveResumeToDB: vi.fn(),
  getResumeById: vi.fn(),
  getAllResumes: vi.fn(),
  saveSettings: vi.fn(),
  getSettings: vi.fn()
}))

vi.mock('@utils/db', () => db)

import { useResumeStore } from '@stores/resume'
import { DEFAULT_SECTION_ORDER } from '@/domain/resumeSchema'

describe('resumeStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
    db.saveResumeToDB.mockImplementation(async (data, id) => id || 1)
    db.getResumeById.mockResolvedValue(null)
    db.getAllResumes.mockResolvedValue([])
    db.saveSettings.mockResolvedValue()
    db.getSettings.mockResolvedValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('loads resume and settings from IndexedDB on init', async () => {
    db.getAllResumes.mockResolvedValue([{ id: 7, data: { personalInfo: { name: '李四' } } }])
    db.getResumeById.mockResolvedValue({
      id: 7,
      data: { personalInfo: { name: '李四' }, summary: '简介' }
    })
    db.getSettings.mockImplementation(async key => {
      if (key === 'currentResumeId') return 7
      if (key === 'selectedTemplate') return 'classic'
      if (key === 'sectionOrder') return ['summary', 'personalInfo']
      return null
    })

    const store = useResumeStore()
    await store.init()

    expect(store.isDataLoaded).toBe(true)
    expect(store.currentResumeId).toBe(7)
    expect(store.resumeData.personalInfo.name).toBe('李四')
    expect(store.selectedTemplate).toBe('classic')
    expect(store.sectionOrder[0]).toBe('personalInfo')
    expect(store.sectionOrder).toEqual(expect.arrayContaining(DEFAULT_SECTION_ORDER))
  })

  it('migrates legacy localStorage data to IndexedDB and clears legacy keys', async () => {
    localStorage.setItem('resumeData', JSON.stringify({ personalInfo: { name: '王五' }, summary: '旧数据' }))
    localStorage.setItem('resume_photo', 'data:image/png;base64,abc')
    localStorage.setItem('selectedTemplate', 'compact')
    localStorage.setItem('sectionOrder', JSON.stringify(['summary', 'personalInfo']))

    const store = useResumeStore()
    await store.init()

    expect(store.resumeData.personalInfo.name).toBe('王五')
    expect(store.resumeData.personalInfo.photo).toBe('data:image/png;base64,abc')
    expect(store.selectedTemplate).toBe('compact')
    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('resumeData')).toBeNull()
    expect(localStorage.getItem('resume_photo')).toBeNull()
    expect(localStorage.getItem('selectedTemplate')).toBeNull()
    expect(localStorage.getItem('sectionOrder')).toBeNull()
  })

  it('auto-saves after the configured interval', async () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({ autoSave: true, saveInterval: 2 }))
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockClear()

    store.updateSummary('新的简介')
    await nextTick()
    await vi.advanceTimersByTimeAsync(1999)
    expect(db.saveResumeToDB).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)
    expect(db.saveResumeToDB.mock.calls[0][0].summary).toBe('新的简介')
  })

  it('does not auto-save when autoSave is disabled', async () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({ autoSave: false, saveInterval: 1 }))
    const store = useResumeStore()
    await store.init()
    expect(store.isAutoSaveEnabled).toBe(false)
    db.saveResumeToDB.mockClear()

    store.updateSummary('不保存')
    await nextTick()
    await vi.advanceTimersByTimeAsync(5000)
    expect(db.saveResumeToDB).not.toHaveBeenCalled()
  })

  it('applies autoSave and saveInterval updates', async () => {
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockClear()

    store.updateSettings({ autoSave: true, saveInterval: 3000 })
    await nextTick()
    await vi.advanceTimersByTimeAsync(2999)
    expect(db.saveResumeToDB).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)

    store.updateSettings({ autoSave: false })
    db.saveResumeToDB.mockClear()
    store.updateSummary('关闭后不保存')
    await nextTick()
    await vi.advanceTimersByTimeAsync(5000)
    expect(db.saveResumeToDB).not.toHaveBeenCalled()
  })

  it('flushes pending changes immediately', async () => {
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockClear()

    store.updateSummary('立即保存')
    await nextTick()
    await store.flushPendingSave()

    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)
    expect(db.saveResumeToDB.mock.calls[0][0].summary).toBe('立即保存')
  })

  it('keeps photo in resume data without writing localStorage', async () => {
    const store = useResumeStore()
    await store.init()

    store.updatePhoto('data:image/png;base64,photo')
    expect(store.resumeData.personalInfo.photo).toBe('data:image/png;base64,photo')
    expect(localStorage.getItem('resume_photo')).toBeNull()

    store.removePhoto()
    expect(store.resumeData.personalInfo.photo).toBe('')
  })

  it('applies AI section content with normalization', async () => {
    const store = useResumeStore()
    await store.init()

    expect(store.applySectionContent('summary', 'AI 简介')).toBe(true)
    expect(store.resumeData.summary).toBe('AI 简介')

    expect(store.applySectionContent('workExperience', [{ company: 'ACME', position: '工程师' }])).toBe(true)
    expect(store.resumeData.workExperience[0]).toMatchObject({ company: 'ACME', position: '工程师' })
    expect(store.resumeData.workExperience[0].id).toBeTruthy()

    expect(store.applySectionContent('skills', { items: ['Vue.js'] })).toBe(true)
    expect(store.resumeData.skills[0].name).toBe('Vue.js')

    expect(store.applySectionContent('unknown', [])).toBe(false)
    expect(store.applySectionContent('summary', '')).toBe(false)
  })

  it('imports resume JSON with validation and normalization', async () => {
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockClear()

    const result = await store.importResumeData({
      personalInfo: { name: '赵六', position: '产品经理' },
      summary: '导入的简介',
      workExperience: [{ company: 'ACME', jobTitle: '产品经理' }]
    })

    expect(result.ok).toBe(true)
    expect(store.resumeData.personalInfo.name).toBe('赵六')
    expect(store.resumeData.personalInfo.targetPosition).toBe('产品经理')
    expect(store.resumeData.workExperience[0].position).toBe('产品经理')
    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)

    const invalid = await store.importResumeData({ personalInfo: 'bad', workExperience: 'bad' })
    expect(invalid.ok).toBe(false)
    expect(invalid.errors.length).toBeGreaterThan(0)
  })

  it('normalizes section order and persists it', async () => {
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockClear()

    await store.updateSectionOrder(['summary', 'personalInfo', 'unknown'])

    expect(store.sectionOrder[0]).toBe('personalInfo')
    expect(store.sectionOrder).toContain('summary')
    expect(store.sectionOrder).not.toContain('unknown')
    expect(store.sectionOrder).toEqual(expect.arrayContaining(DEFAULT_SECTION_ORDER))
    expect(db.saveResumeToDB).toHaveBeenCalledTimes(1)
  })

  it('falls back to localStorage when IndexedDB persistence fails', async () => {
    const store = useResumeStore()
    await store.init()
    db.saveResumeToDB.mockRejectedValueOnce(new Error('quota'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    store.updateSummary('兜底')
    await nextTick()
    await store.flushPendingSave()

    expect(localStorage.getItem('resumeData')).toContain('兜底')
    consoleSpy.mockRestore()
  })
})
