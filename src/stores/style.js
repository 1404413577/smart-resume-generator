import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { saveSettings, getSettings } from '@utils/db'

const DEFAULT_GLOBAL_SETTINGS = {
  theme: {
    primary: '#409eff',
    primaryLight: '#66b3ff',
    primaryDark: '#1a73e8',
    secondary: '#67c23a',
    accent: '#e6a23c',
    warning: '#f56c6c',
    textPrimary: '#303133',
    textSecondary: '#606266',
    textPlaceholder: '#c0c4cc',
    background: '#ffffff',
    backgroundSecondary: '#f5f7fa',
    border: '#dcdfe6',
    preset: 'professional'
  },
  typography: {
    baseFontSize: 14,
    titleFontSize: 18,
    subtitleFontSize: 16,
    fontFamily: '"Noto Sans SC", "Source Han Sans SC", "Source Han Sans CN", system-ui, sans-serif',
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    },
    letterSpacing: 'normal'
  },
  spacing: {
    pageMargin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    moduleSpacing: 12,
    lineHeight: 1.5,
    sectionSpacing: 16,
    itemSpacing: 8,
    paragraphSpacing: 12
  },
  layout: {
    alignment: {
      global: 'left',
      headings: 'left',
      content: 'left',
      contact: 'right'
    }
  },
  pageSettings: {
    pageCount: 1,
    pagingMode: 'auto',
    showPageNumbers: true,
    pageBreaks: []
  }
}

const cloneDefaults = () => JSON.parse(JSON.stringify(DEFAULT_GLOBAL_SETTINGS))

const mergeSettings = (saved = {}) => {
  const defaults = cloneDefaults()
  return {
    theme: { ...defaults.theme, ...saved.theme },
    typography: {
      ...defaults.typography,
      ...saved.typography,
      fontWeight: { ...defaults.typography.fontWeight, ...saved.typography?.fontWeight }
    },
    spacing: {
      ...defaults.spacing,
      ...saved.spacing,
      pageMargin: { ...defaults.spacing.pageMargin, ...saved.spacing?.pageMargin }
    },
    layout: {
      ...defaults.layout,
      ...saved.layout,
      alignment: { ...defaults.layout.alignment, ...saved.layout?.alignment }
    },
    pageSettings: { ...defaults.pageSettings, ...saved.pageSettings }
  }
}

export const useStyleStore = defineStore('style', () => {
  const globalSettings = ref(cloneDefaults())
  const isLoaded = ref(false)

  let saveTimer = null
  const persist = () => {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(async () => {
      try {
        await saveSettings('globalSettings', globalSettings.value)
      } catch (error) {
        console.warn('保存样式设置到 IndexedDB 失败:', error)
      }
      try {
        localStorage.setItem('globalSettings', JSON.stringify(globalSettings.value))
      } catch (error) {
        console.warn('保存样式设置到 localStorage 失败:', error)
      }
    }, 400)
  }

  watch(globalSettings, () => {
    if (isLoaded.value) persist()
  }, { deep: true })

  const load = async () => {
    let saved = null
    try {
      saved = await getSettings('globalSettings')
    } catch (error) {
      console.warn('读取 IndexedDB 样式设置失败:', error)
    }
    if (!saved) {
      try {
        const raw = localStorage.getItem('globalSettings')
        if (raw) saved = JSON.parse(raw)
      } catch (error) {
        console.warn('读取 localStorage 样式设置失败:', error)
      }
    }
    if (saved) {
      globalSettings.value = mergeSettings(saved)
    }
    isLoaded.value = true
  }

  const init = async () => {
    await load()
  }

  const updateGlobalSettings = (updates = {}) => {
    Object.keys(updates).forEach(key => {
      const value = updates[key]
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        globalSettings.value[key] = {
          ...globalSettings.value[key],
          ...value
        }
      } else {
        globalSettings.value[key] = value
      }
    })
  }

  const updateTypographySetting = (key, value) => {
    globalSettings.value.typography[key] = value
  }

  const updateSpacingSetting = (key, value) => {
    if (key === 'pageMargin') {
      globalSettings.value.spacing.pageMargin = { ...globalSettings.value.spacing.pageMargin, ...value }
    } else {
      globalSettings.value.spacing[key] = value
    }
  }

  const updatePageSetting = (key, value) => {
    globalSettings.value.pageSettings[key] = value
  }

  const resetGlobalSettings = () => {
    globalSettings.value = cloneDefaults()
  }

  return {
    globalSettings,
    isLoaded,
    init,
    updateGlobalSettings,
    updateTypographySetting,
    updateSpacingSetting,
    updatePageSetting,
    resetGlobalSettings
  }
})
