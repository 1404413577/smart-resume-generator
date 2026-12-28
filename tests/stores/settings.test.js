// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '@stores/settings'

describe('settingsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('loads defaults when nothing is saved', () => {
    const store = useSettingsStore()
    const settings = store.loadSettings()
    expect(store.isLoaded).toBe(true)
    expect(settings.autoSave).toBe(true)
    expect(settings.saveInterval).toBe(5)
    expect(['online', 'gemini']).toContain(settings.aiEngine)
  })

  it('normalizes removed AI engines to online', () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({ aiEngine: 'local', aiModel: 'x' }))
    const store = useSettingsStore()
    const settings = store.loadSettings()
    expect(settings.aiEngine).toBe('online')
    expect(settings.aiModel).toBe('x')
  })

  it('persists updates and supports export/import', () => {
    const store = useSettingsStore()
    store.loadSettings()
    store.updateSetting('aiModel', 'deepseek-chat')

    const saved = JSON.parse(localStorage.getItem('resumeBuilderSettings'))
    expect(saved.aiModel).toBe('deepseek-chat')

    const exported = store.exportSettings()
    expect(JSON.parse(exported).aiModel).toBe('deepseek-chat')

    store.importSettings({ aiModel: 'glm-4.5-air', aiEngine: 'gemini' })
    expect(store.settings.aiModel).toBe('glm-4.5-air')
    expect(store.settings.aiEngine).toBe('gemini')
  })

  it('resets settings and clears storage', () => {
    const store = useSettingsStore()
    store.loadSettings()
    store.updateSetting('aiModel', 'custom-model')
    store.resetSettings()
    expect(localStorage.getItem('resumeBuilderSettings')).toBeNull()
    expect(store.settings.aiModel).not.toBe('custom-model')
  })
})
