import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { validateTemplateRegistrySources } from '@/templates/validators/validateTemplateRegistry'

const read = (file) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8')

describe('template registry', () => {
  it('passes validation for the real registry', () => {
    const result = validateTemplateRegistrySources({
      registrySource: read('src/templates/index.js'),
      categoriesSource: read('src/templates/templateCategories.js')
    })

    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
    expect(result.valid).toBe(true)
    expect(result.templateIds).toHaveLength(10)
    expect(result.categoryIds).toHaveLength(7)
  })

  it('reports duplicate ids, unknown categories and missing component mappings', () => {
    const registrySource = `
const templates = {
  modern: markRaw(ModernTemplate)
}

export const templateRegistry = {
  modern: {
    name: '现代单栏',
    component: templates.modern,
    description: '描述',
    category: 'professional',
    features: ['a', 'b', 'c'],
    suitableFor: ['x', 'y', 'z']
  },
  modern: {
    name: '现代单栏',
    component: templates.modern,
    description: '描述',
    category: 'professional',
    features: ['a', 'b', 'c'],
    suitableFor: ['x', 'y', 'z']
  },
  broken: {
    name: '坏模板',
    component: templates.missing,
    description: '描述',
    category: 'unknown',
    features: ['a'],
    suitableFor: ['x']
  }
}
`
    const categoriesSource = `export const templateCategories = {\n  professional: '专业'\n}\n`

    const result = validateTemplateRegistrySources({ registrySource, categoriesSource })

    expect(result.valid).toBe(false)
    expect(result.errors).toContain('templateRegistry 存在重复模板 ID')
    expect(result.errors.some(error => error.includes('未在 templates 映射中注册'))).toBe(true)
    expect(result.errors.some(error => error.includes('category 未出现在 templateCategories'))).toBe(true)
    expect(result.errors.some(error => error.includes('features 需要 3 到 5 项'))).toBe(true)
  })
})
