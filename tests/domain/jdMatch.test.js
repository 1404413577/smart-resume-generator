import { describe, it, expect } from 'vitest'
import { extractJdKeywords, buildResumeText, analyzeAts, analyzeJdMatch } from '@/domain/jdMatch'

const resume = {
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800000000',
    targetPosition: '前端工程师'
  },
  summary: '五年前端开发经验，熟悉 Vue、TypeScript 和 MySQL，负责过核心业务开发。',
  workExperience: [
    {
      company: 'ACME',
      position: '前端工程师',
      description: '使用 Vue3 和 TypeScript 开发后台系统，性能提升 30%。',
      achievements: ['优化首屏加载时间 40%']
    }
  ],
  education: [{ school: '某大学', major: '计算机科学', degree: '本科' }],
  skills: [{ name: 'Vue' }, { name: 'TypeScript' }, { name: 'MySQL' }],
  projects: [],
  certifications: [],
  languages: []
}

describe('jdMatch', () => {
  it('extracts skill keywords from Chinese and English JD', () => {
    const keywords = extractJdKeywords('负责前端开发，熟悉 Vue3、TypeScript、Node.js，了解 Java 和 MySQL，具备良好的沟通能力。')
    expect(keywords).toEqual(expect.arrayContaining(['Vue', 'TypeScript', 'Node.js', 'Java', 'MySQL', '沟通能力']))
    expect(keywords).not.toContain('JavaScript')
  })

  it('builds resume text from all sections', () => {
    const text = buildResumeText(resume)
    expect(text).toContain('张三')
    expect(text).toContain('Vue3')
    expect(text).toContain('MySQL')
    expect(text).toContain('某大学')
  })

  it('analyzes keyword coverage and missing keywords', () => {
    const result = analyzeJdMatch(resume, '前端工程师，熟悉 Vue、TypeScript、Node.js 和 MySQL，具备沟通能力。')
    const matched = result.matched.map(item => item.keyword)
    const missing = result.missing.map(item => item.keyword)
    expect(matched).toEqual(expect.arrayContaining(['Vue', 'TypeScript', 'MySQL']))
    expect(missing).toEqual(expect.arrayContaining(['Node.js', '沟通能力']))
    expect(result.score).toBeGreaterThan(0)
    expect(result.score).toBeLessThan(100)
    expect(result.suggestions.join(' ')).toContain('Node.js')
  })

  it('runs ATS checks for contact, sections and quantified results', () => {
    const result = analyzeAts(resume)
    const byId = Object.fromEntries(result.checks.map(check => [check.id, check]))
    expect(byId.name.status).toBe('pass')
    expect(byId.contact.status).toBe('pass')
    expect(byId.skills.status).toBe('pass')
    expect(byId.quantified.status).toBe('pass')
    expect(result.score).toBeGreaterThan(60)

    const empty = analyzeAts({ personalInfo: {} })
    const emptyById = Object.fromEntries(empty.checks.map(check => [check.id, check]))
    expect(emptyById.name.status).toBe('fail')
    expect(emptyById.contact.status).toBe('fail')
  })
})
