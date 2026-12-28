const readKeys = (source) => {
  return [...source.matchAll(/^\s*'?([a-zA-Z][\w-]*)'?:\s*\{/gm)].map(match => match[1])
}

const readObjectBlock = (source, key) => {
  const keyMatch = source.match(new RegExp(`\\n\\s*'?${key}'?:\\s*\\{`))
  if (!keyMatch || keyMatch.index === undefined) return ''

  const openIndex = source.indexOf('{', keyMatch.index)
  let depth = 0

  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index]
    if (char === '{') depth += 1
    if (char === '}') depth -= 1
    if (depth === 0) {
      return source.slice(openIndex + 1, index)
    }
  }

  return ''
}

const readStringProp = (source, field) => {
  return source.match(new RegExp(`${field}:\\s*'([^']*)'`))?.[1] || ''
}

const readArrayProp = (source, field) => {
  const match = source.match(new RegExp(`${field}:\\s*\\[([^\\]]*)\\]`))
  if (!match) return []
  return [...match[1].matchAll(/'([^']+)'/g)].map(item => item[1])
}

const allowedIdPattern = /^[a-z][a-zA-Z0-9]*(?:-[a-zA-Z0-9]+)*$/

export function validateTemplateRegistrySources({
  registrySource,
  categoriesSource
}) {
  const errors = []
  const warnings = []

  const registryMatch = registrySource.match(/export const templateRegistry = \{([\s\S]*?)\n\}/)
  const categoriesMatch = categoriesSource.match(/export const templateCategories = \{([\s\S]*?)\n\}/)
  const templatesMapMatch = registrySource.match(/const templates = \{([\s\S]*?)\n\}/)

  if (!registryMatch) errors.push('未找到 templateRegistry')
  if (!categoriesMatch) errors.push('未找到 templateCategories')
  if (!templatesMapMatch) errors.push('未找到 templates 组件映射')
  if (errors.length) {
    return { valid: false, errors, warnings, templateIds: [], categoryIds: [] }
  }

  const templateIds = readKeys(registryMatch[1])
  const categoryIds = [...categoriesMatch[1].matchAll(/^\s*([a-zA-Z][\w-]*):\s*'[^']+'/gm)].map(match => match[1])
  const componentKeys = [...templatesMapMatch[1].matchAll(/^\s*'?([a-zA-Z][\w-]*)'?:\s*markRaw\(/gm)].map(match => match[1])
  const allowedCategories = new Set(categoryIds)

  if (new Set(templateIds).size !== templateIds.length) {
    errors.push('templateRegistry 存在重复模板 ID')
  }

  if (new Set(categoryIds).size !== categoryIds.length) {
    errors.push('templateCategories 存在重复分类 ID')
  }

  for (const id of templateIds) {
    if (!allowedIdPattern.test(id)) {
      errors.push(`${id} 模板 ID 必须使用英文、数字、驼峰或短横线`)
    }
  }

  for (const id of templateIds) {
    const block = readObjectBlock(registryMatch[1], id)
    if (!block) {
      errors.push(`无法读取模板配置: ${id}`)
      continue
    }

    const name = readStringProp(block, 'name')
    const description = readStringProp(block, 'description')
    const category = readStringProp(block, 'category')
    const features = readArrayProp(block, 'features')
    const suitableFor = readArrayProp(block, 'suitableFor')
    const componentMatch = block.match(/component:\s*templates(?:\.([a-zA-Z][\w-]*)|\[['"]([^'"]+)['"]\])/)

    for (const field of ['name', 'component', 'description', 'category', 'features', 'suitableFor']) {
      if (!block.includes(`${field}:`)) errors.push(`${id} 缺少 ${field}`)
    }

    if (componentMatch) {
      const componentKey = componentMatch[1] || componentMatch[2]
      if (!componentKeys.includes(componentKey)) {
        errors.push(`${id} 引用的组件未在 templates 映射中注册: ${componentKey}`)
      }
    } else if (block.includes('component:')) {
      errors.push(`${id} 的 component 必须引用 templates 映射中的组件`)
    }

    if (name.length < 2 || name.length > 8) errors.push(`${id} name 应为 2 到 8 个字符`)
    if (description.length === 0 || description.length > 36) errors.push(`${id} description 应为 1 到 36 个字符`)
    if (!category) errors.push(`${id} 缺少 category`)
    if (category && !allowedCategories.has(category)) errors.push(`${id} 的 category 未出现在 templateCategories: ${category}`)

    if (features.length < 3 || features.length > 5) errors.push(`${id} features 需要 3 到 5 项`)
    if (suitableFor.length < 3 || suitableFor.length > 5) errors.push(`${id} suitableFor 需要 3 到 5 项`)
  }

  for (const key of componentKeys) {
    if (!templateIds.includes(key)) {
      warnings.push(`templates 映射中的组件未被 templateRegistry 使用: ${key}`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    templateIds,
    categoryIds
  }
}
