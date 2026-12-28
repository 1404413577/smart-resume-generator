import { describe, it, expect } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createPinia, setActivePinia } from 'pinia'
import fs from 'node:fs'
import path from 'node:path'
import { getAllTemplates } from '@templates'
import { sampleResumeData } from '@/data'
import {
  buildTemplateVars,
  formatRange,
  getSkillText,
  hasDetailedSkills,
  getContactItems,
  getOrderedSections
} from '@/templates/templateHelpers'

const renderTemplate = async (template) => {
  const pinia = createPinia()
  setActivePinia(pinia)
  const app = createSSRApp({
    render: () => h(template.component, {
      resumeData: sampleResumeData,
      templateId: template.id,
      renderMode: 'preview'
    })
  })
  app.use(pinia)
  return renderToString(app)
}

describe('resume templates', () => {
  const templates = getAllTemplates()

  it('renders every registered template with sample content', async () => {
    for (const template of templates) {
      const html = await renderTemplate(template)
      expect(html).toContain('张三')
      expect(html).toContain('工作经历')
      expect(html).toContain('教育背景')
      expect(html).toContain('技能特长')
      expect(html).toContain('项目经历')
    }
  })

  it('renders each template with its own root class', async () => {
    for (const template of templates) {
      const html = await renderTemplate(template)
      if (template.id === 'timeline') {
        expect(html).toContain('timeline-resume-template')
      } else if (template.id === 'portrait-column') {
        expect(html).toContain('portrait-column-template')
      } else {
        expect(html).toContain('base-resume-template')
        expect(html).toContain(`template-${template.id}`)
      }
    }
  })

  it('marks only timeline and portrait-column as fixed layout', () => {
    const fixedIds = templates.filter(template => template.fixedLayout).map(template => template.id).sort()
    expect(fixedIds).toEqual(['portrait-column', 'timeline'])
  })

  it('wrapper templates scope deep selectors without repeating the template class', () => {
    const wrapperFiles = [
      'ModernTemplate.vue',
      'ClassicTemplate.vue',
      'CompactTemplate.vue',
      'ExecutiveTemplate.vue',
      'AcademicTemplate.vue',
      'AtsCleanTemplate.vue',
      'EditorialTemplate.vue',
      'TechGridTemplate.vue'
    ]

    for (const file of wrapperFiles) {
      const source = fs.readFileSync(
        path.resolve(process.cwd(), 'src/templates/components', file),
        'utf8'
      )
      expect(source).not.toMatch(/:deep\(\.template-[a-z-]+ /)
      expect(source).toContain(':deep(')
    }
  })

  it('builds template CSS variables from style settings and preview themes', () => {
    const vars = buildTemplateVars({
      prefix: 'tpl',
      settings: {
        theme: { primary: '#111111', textPrimary: '#222222' },
        typography: { baseFontSize: 16, titleFontSize: 20 },
        spacing: {
          lineHeight: 1.6,
          moduleSpacing: 18,
          pageMargin: { top: 30, right: 30, bottom: 30, left: 30 }
        },
        layout: { columnGap: 32 }
      },
      previewTheme: { primary: '#ff0000' },
      defaults: {
        primary: '#000000',
        secondary: '#333333',
        accent: '#444444',
        text: '#555555',
        muted: '#666666',
        bg: '#ffffff',
        border: '#cccccc',
        lineHeight: 1.5,
        titleSize: 18,
        sectionGap: 14,
        columnGap: 24
      }
    })

    expect(vars['--tpl-primary']).toBe('#ff0000')
    expect(vars['--tpl-text']).toBe('#222222')
    expect(vars['--tpl-base-size']).toBe('16px')
    expect(vars['--tpl-title-size']).toBe('20px')
    expect(vars['--tpl-section-gap']).toBe('18px')
    expect(vars['--tpl-column-gap']).toBe('32px')
    expect(vars['--tpl-padding']).toBe('30px 30px 30px 30px')
  })

  it('provides shared formatting and section helpers', () => {
    expect(formatRange('2020-01', '2021-01')).toBe('2020-01 - 2021-01')
    expect(formatRange('2020-01', '', true)).toBe('2020-01 - 至今')
    expect(formatRange('', '', false)).toBe('')
    expect(getSkillText({ name: 'Vue', description: '熟练使用 Vue' })).toBe('熟练使用 Vue')
    expect(hasDetailedSkills([{ name: 'Vue', description: '熟练使用 Vue 全家桶进行项目开发' }])).toBe(true)
    expect(hasDetailedSkills([{ name: 'Vue' }])).toBe(false)
    expect(getContactItems({
      phone: '123',
      email: 'a@b.com',
      customFields: [
        { name: '城市', value: '北京' },
        { name: '空', value: '' }
      ]
    })).toEqual([
      { label: '电话', value: '123' },
      { label: '邮箱', value: 'a@b.com' },
      { label: '城市', value: '北京' }
    ])

    const sections = getOrderedSections(
      {
        personalInfo: { name: '张三' },
        summary: '简介',
        workExperience: [{ company: 'A' }],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        languages: []
      },
      ['summary', 'personalInfo'],
      { summary: { visible: false } }
    )
    expect(sections).toEqual(['personalInfo', 'workExperience'])
  })
})
