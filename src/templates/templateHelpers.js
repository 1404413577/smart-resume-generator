import { computed } from 'vue'
import { useStyleStore } from '@stores/style'

export const DEFAULT_FONT_FAMILY = '"Noto Sans SC", "Source Han Sans SC", "Source Han Sans CN", system-ui, sans-serif'

const THEME_VAR_MAP = {
  primary: 'primary',
  secondary: 'secondary',
  accent: 'accent',
  text: 'textPrimary',
  muted: 'textSecondary',
  bg: 'background',
  border: 'border'
}

export function buildTemplateVars({ prefix, settings = {}, previewTheme = {}, defaults = {} }) {
  const theme = settings.theme || {}
  const typography = settings.typography || {}
  const spacing = settings.spacing || {}
  const layout = settings.layout || {}
  const pageMargin = spacing.pageMargin || {}
  const vars = {}

  Object.keys(defaults).forEach(key => {
    if (THEME_VAR_MAP[key]) {
      vars[`--${prefix}-${key}`] = previewTheme[key] || theme[THEME_VAR_MAP[key]] || defaults[key]
    }
  })

  vars[`--${prefix}-font`] = typography.fontFamily || DEFAULT_FONT_FAMILY
  vars[`--${prefix}-base-size`] = `${typography.baseFontSize || 14}px`
  vars[`--${prefix}-line-height`] = spacing.lineHeight || defaults.lineHeight || 1.5
  vars[`--${prefix}-padding`] = `${pageMargin.top ?? 24}px ${pageMargin.right ?? 24}px ${pageMargin.bottom ?? 24}px ${pageMargin.left ?? 24}px`

  if (defaults.titleSize !== undefined) {
    vars[`--${prefix}-title-size`] = `${typography.titleFontSize || defaults.titleSize}px`
  }
  if (defaults.sectionGap !== undefined) {
    vars[`--${prefix}-section-gap`] = `${spacing.moduleSpacing || defaults.sectionGap}px`
  }
  if (defaults.columnGap !== undefined) {
    vars[`--${prefix}-column-gap`] = `${layout.columnGap || defaults.columnGap}px`
  }

  return vars
}

export function useTemplateTheme(props, { prefix, previewThemes = {}, defaults = {} }) {
  const styleStore = useStyleStore()
  const globalSettings = computed(() => styleStore.globalSettings || {})
  const templateVars = computed(() => {
    const previewTheme = props.renderMode === 'thumbnail'
      ? (previewThemes[props.templateId] || {})
      : {}
    return buildTemplateVars({
      prefix,
      settings: globalSettings.value,
      previewTheme,
      defaults
    })
  })
  return { globalSettings, templateVars }
}

export const formatRange = (start, end, current = false) => {
  if (!start && !end && !current) return ''
  const right = current ? '至今' : (end || '')
  return [start, right].filter(Boolean).join(' - ')
}

export const getSkillText = (skill) => (skill?.description || skill?.name || '').trim()

export const hasDetailedSkills = (skills = []) => (skills || []).some(skill => (
  Boolean(skill?.description) || getSkillText(skill).length > 28
))

export const getVisibleCustomFields = (personalInfo = {}) => (
  (personalInfo?.customFields || []).filter(field => field?.name && field?.value)
)

export const getContactItems = (personalInfo = {}) => {
  const info = personalInfo || {}
  return [
    { label: '电话', value: info.phone },
    { label: '邮箱', value: info.email },
    { label: '城市', value: info.address },
    { label: '网站', value: info.website },
    { label: 'LinkedIn', value: info.linkedin },
    { label: 'GitHub', value: info.github },
    ...getVisibleCustomFields(info).map(field => ({ label: field.name, value: field.value }))
  ].filter(item => item.value)
}

export const getAvatarPositionClass = (personalInfo = {}) => {
  const position = personalInfo?.photoPosition
  return `avatar-${['left', 'center', 'right'].includes(position) ? position : 'center'}`
}

export const isSectionVisible = (sectionConfig, sectionKey) => (
  sectionConfig?.[sectionKey]?.visible !== false
)

export const hasSectionContent = (resumeData, sectionKey) => {
  if (sectionKey === 'personalInfo') return true
  if (sectionKey === 'summary') return Boolean(resumeData?.summary)
  const value = resumeData?.[sectionKey]
  return Array.isArray(value) && value.length > 0
}

export const getOrderedSections = (resumeData, sectionOrder, sectionConfig) => {
  const defaults = ['personalInfo', 'summary', 'workExperience', 'education', 'skills', 'projects', 'certifications', 'languages']
  const order = [...new Set([...(sectionOrder || []), ...defaults])]
  return order.filter(key => isSectionVisible(sectionConfig, key) && hasSectionContent(resumeData, key))
}
