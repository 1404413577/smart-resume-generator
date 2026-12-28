import { describe, it, expect } from 'vitest'
import { validateResumeData } from '@/domain/resumeValidator'
import { createEmptyResumeData } from '@/domain/resumeSchema'

describe('validateResumeData', () => {
  it('rejects non-object input', () => {
    const result = validateResumeData(null)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('resumeData must be an object')
  })

  it('warns on missing sections and empty name', () => {
    const result = validateResumeData({ personalInfo: {} })
    expect(result.valid).toBe(true)
    expect(result.warnings).toContain('Missing section: summary')
    expect(result.warnings).toContain('personalInfo.name is empty')
  })

  it('reports type errors for array sections', () => {
    const result = validateResumeData({
      ...createEmptyResumeData(),
      workExperience: 'oops',
      skills: {}
    })
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('workExperience must be an array')
    expect(result.errors).toContain('skills must be an array')
  })

  it('accepts a complete resume', () => {
    const data = createEmptyResumeData()
    data.personalInfo.name = '张三'
    const result = validateResumeData(data)
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })
})
