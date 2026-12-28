// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { saveSettingsMock, getSettingsMock } = vi.hoisted(() => ({
  saveSettingsMock: vi.fn(),
  getSettingsMock: vi.fn()
}))

vi.mock('@utils/db', () => ({
  saveSettings: saveSettingsMock,
  getSettings: getSettingsMock
}))

import { useStyleStore } from '@stores/style'

describe('styleStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('starts with default settings', () => {
    const store = useStyleStore()
    expect(store.globalSettings.theme.primary).toBe('#409eff')
    expect(store.globalSettings.typography.baseFontSize).toBe(14)
    expect(store.globalSettings.spacing.pageMargin.top).toBe(20)
    expect(store.globalSettings.layout.alignment.global).toBe('left')
  })

  it('merges partial updates and nested spacing updates', () => {
    const store = useStyleStore()
    store.updateGlobalSettings({ theme: { primary: '#000000' } })
    store.updateSpacingSetting('pageMargin', { top: 32 })
    store.updateTypographySetting('baseFontSize', 16)

    expect(store.globalSettings.theme.primary).toBe('#000000')
    expect(store.globalSettings.theme.accent).toBe('#e6a23c')
    expect(store.globalSettings.spacing.pageMargin).toEqual({ top: 32, right: 20, bottom: 20, left: 20 })
    expect(store.globalSettings.typography.baseFontSize).toBe(16)
  })

  it('resets to defaults', () => {
    const store = useStyleStore()
    store.updateGlobalSettings({ theme: { primary: '#000000' } })
    store.resetGlobalSettings()
    expect(store.globalSettings.theme.primary).toBe('#409eff')
  })

  it('loads saved settings from IndexedDB and merges defaults', async () => {
    getSettingsMock.mockResolvedValue({
      theme: { primary: '#123456' },
      spacing: { pageMargin: { top: 30 } }
    })

    const store = useStyleStore()
    await store.init()

    expect(store.isLoaded).toBe(true)
    expect(store.globalSettings.theme.primary).toBe('#123456')
    expect(store.globalSettings.theme.accent).toBe('#e6a23c')
    expect(store.globalSettings.spacing.pageMargin).toEqual({ top: 30, right: 20, bottom: 20, left: 20 })
  })

  it('falls back to localStorage when IndexedDB has no settings', async () => {
    getSettingsMock.mockResolvedValue(null)
    localStorage.setItem('globalSettings', JSON.stringify({ typography: { baseFontSize: 15 } }))

    const store = useStyleStore()
    await store.init()

    expect(store.globalSettings.typography.baseFontSize).toBe(15)
  })
})
