// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

const { exportPdfMock, exportWordMock, messageMock } = vi.hoisted(() => ({
  exportPdfMock: vi.fn(),
  exportWordMock: vi.fn(),
  messageMock: { success: vi.fn(), error: vi.fn() }
}))

vi.mock('@/services/exportService', () => ({
  exportResumePdf: exportPdfMock,
  exportResumeWord: exportWordMock
}))

vi.mock('element-plus', () => ({
  ElMessage: messageMock
}))

import { useResumeExport } from '@/composables/useResumeExport'

const completeResume = {
  personalInfo: {
    name: '张三',
    email: 'a@b.com',
    phone: '13800000000',
    targetPosition: '前端',
    photo: ''
  },
  summary: '五年前端开发经验，熟悉 Vue 和 TypeScript。',
  workExperience: [{ company: 'ACME', position: '前端', description: '负责业务开发' }],
  skills: [{ name: 'Vue' }],
  education: [],
  projects: [],
  certifications: [],
  languages: []
}

const createStore = (resumeData) => ({ resumeData })

describe('useResumeExport', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = '<div id="resume-preview"></div>'
    exportPdfMock.mockResolvedValue(true)
    exportWordMock.mockResolvedValue(new Blob(['docx']))
  })

  it('shows preflight dialog before exporting an incomplete resume', async () => {
    const store = createStore({ personalInfo: {} })
    const { exportPDF, preflightVisible, preflightIssues, confirmPreflightExport } = useResumeExport(store)

    await exportPDF()
    expect(preflightVisible.value).toBe(true)
    expect(preflightIssues.value.length).toBeGreaterThan(0)
    expect(exportPdfMock).not.toHaveBeenCalled()

    await confirmPreflightExport()
    expect(preflightVisible.value).toBe(false)
    expect(exportPdfMock).toHaveBeenCalledTimes(1)
  })

  it('exports directly when the resume passes preflight', async () => {
    const store = createStore(completeResume)
    const { exportPDF, preflightVisible } = useResumeExport(store)

    await exportPDF()
    expect(preflightVisible.value).toBe(false)
    expect(exportPdfMock).toHaveBeenCalledWith({ filename: '张三.pdf' })
  })

  it('shows a diagnosis dialog when export fails', async () => {
    exportPdfMock.mockRejectedValueOnce(new Error('当前浏览器不支持打印导出'))
    const store = createStore(completeResume)
    const { exportPDF, diagnosisVisible, diagnosis } = useResumeExport(store)

    await exportPDF()
    expect(diagnosisVisible.value).toBe(true)
    expect(diagnosis.value.title).toBe('无法打开打印对话框')
  })

  it('navigates to the issue section when clicking a preflight issue', async () => {
    const onNavigate = vi.fn()
    const store = createStore({ personalInfo: {} })
    const { exportPDF, handlePreflightIssue, preflightVisible } = useResumeExport(store, { onNavigate })

    await exportPDF()
    handlePreflightIssue({ section: 'personalInfo' })
    expect(preflightVisible.value).toBe(false)
    expect(onNavigate).toHaveBeenCalledWith('personalInfo')
  })
})
