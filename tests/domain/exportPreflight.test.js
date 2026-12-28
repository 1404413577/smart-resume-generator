import { describe, it, expect } from 'vitest'
import { analyzeResumeForExport, diagnoseExportError, A4_HEIGHT_PX } from '@/domain/exportPreflight'

const completeResume = {
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800000000',
    targetPosition: '前端工程师',
    photo: ''
  },
  summary: '五年前端开发经验，熟悉 Vue 和 TypeScript。',
  workExperience: [{ company: 'ACME', position: '前端工程师', description: '负责核心业务开发' }],
  skills: [{ name: 'Vue' }],
  education: [],
  projects: [],
  certifications: [],
  languages: []
}

describe('exportPreflight', () => {
  it('reports missing name and contact as errors', () => {
    const result = analyzeResumeForExport({ personalInfo: {} })
    const ids = result.issues.map(issue => issue.id)
    expect(ids).toContain('missing-name')
    expect(ids).toContain('missing-contact')
    expect(result.errors.length).toBeGreaterThanOrEqual(2)
  })

  it('reports empty sections and large photo as warnings', () => {
    const result = analyzeResumeForExport({
      personalInfo: {
        name: '张三',
        email: 'a@b.com',
        phone: '13800000000',
        targetPosition: '前端',
        photo: 'x'.repeat(1_600_000)
      },
      summary: '',
      workExperience: [],
      projects: [],
      skills: []
    })
    const ids = result.issues.map(issue => issue.id)
    expect(ids).toContain('empty-summary')
    expect(ids).toContain('empty-experience')
    expect(ids).toContain('empty-skills')
    expect(ids).toContain('large-photo')
  })

  it('reports content overflow when preview exceeds one A4 page', () => {
    const result = analyzeResumeForExport(completeResume, {
      previewHeightPx: A4_HEIGHT_PX * 2.1
    })
    const overflow = result.issues.find(issue => issue.id === 'content-overflow')
    expect(overflow).toBeTruthy()
    expect(overflow.meta.pages).toBe(3)
  })

  it('returns no issues for a complete one-page resume', () => {
    const result = analyzeResumeForExport(completeResume, {
      previewHeightPx: A4_HEIGHT_PX
    })
    expect(result.hasIssues).toBe(false)
  })

  it('diagnoses common export errors', () => {
    expect(diagnoseExportError(new Error('当前浏览器不支持打印导出'), { type: 'pdf' }).title)
      .toBe('无法打开打印对话框')
    expect(diagnoseExportError(Object.assign(new Error('quota'), { name: 'QuotaExceededError' }), { type: 'word' }).title)
      .toBe('导出数据过大')
    expect(diagnoseExportError(new Error('Failed to fetch dynamically imported module'), { type: 'word' }).title)
      .toBe('导出模块加载失败')
    expect(diagnoseExportError(new Error('unknown'), { type: 'word' }).title)
      .toBe('Word 导出失败')
  })
})
