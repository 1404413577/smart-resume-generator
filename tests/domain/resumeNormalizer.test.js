import { describe, it, expect } from 'vitest'
import { normalizeResumeData } from '@/domain/resumeNormalizer'
import { createEmptyResumeData } from '@/domain/resumeSchema'

describe('normalizeResumeData', () => {
  it('returns the full schema shape for empty input', () => {
    const result = normalizeResumeData(undefined)
    expect(result).toEqual(createEmptyResumeData())
  })

  it('maps legacy personal info fields', () => {
    const result = normalizeResumeData({
      personalInfo: {
        name: '张三',
        position: '前端工程师',
        photoPosition: 'diagonal',
        customFields: [{ label: '城市', value: '北京' }]
      }
    })

    expect(result.personalInfo.targetPosition).toBe('前端工程师')
    expect(result.personalInfo.photoPosition).toBe('center')
    expect(result.personalInfo.customFields[0]).toMatchObject({
      id: 'custom-field-1',
      name: '城市',
      value: '北京'
    })
  })

  it('maps legacy work experience fields', () => {
    const result = normalizeResumeData({
      workExperience: [
        {
          company: 'ACME',
          jobTitle: '工程师',
          responsibilities: ['负责 A', '负责 B']
        }
      ]
    })

    expect(result.workExperience[0]).toMatchObject({
      id: 'work-1',
      company: 'ACME',
      position: '工程师',
      description: '负责 A\n负责 B',
      achievements: ['负责 A', '负责 B']
    })
  })

  it('maps legacy education, skill, project, certification and language fields', () => {
    const result = normalizeResumeData({
      education: [{ school: '某大学', graduationDate: '2024-06' }],
      skills: ['Vue.js', { name: 'React', proficiency: '高级' }],
      projects: [{ name: '项目 A', technologies: 'Vue, Vite', achievements: ['提升 30%'] }],
      certifications: [{ name: 'CET-6', organization: '教育部', issueDate: '2022-12' }],
      languages: ['英语', { name: '日语', proficiency: 'N2' }]
    })

    expect(result.education[0].endDate).toBe('2024-06')
    expect(result.skills[0]).toMatchObject({ id: 'skill-1', name: 'Vue.js', level: '' })
    expect(result.skills[1]).toMatchObject({ id: 'skill-2', name: 'React', level: '高级' })
    expect(result.projects[0].technologies).toEqual(['Vue', 'Vite'])
    expect(result.projects[0].highlights).toEqual(['提升 30%'])
    expect(result.certifications[0]).toMatchObject({ issuer: '教育部', date: '2022-12' })
    expect(result.languages[0]).toMatchObject({ id: 'language-1', name: '英语' })
    expect(result.languages[1]).toMatchObject({ name: '日语', level: 'N2' })
  })

  it('keeps customModulesData and coerces invalid sections', () => {
    const result = normalizeResumeData({
      summary: 123,
      workExperience: 'not-an-array',
      customModulesData: { custom1: { field: 'value' } }
    })

    expect(result.summary).toBe('123')
    expect(result.workExperience).toEqual([])
    expect(result.customModulesData).toEqual({ custom1: { field: 'value' } })
  })
})
