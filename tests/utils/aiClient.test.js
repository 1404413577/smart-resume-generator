// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { AIService, getAiSettings, DEFAULT_AI_SETTINGS } from '@utils/ai/aiClient'

describe('aiClient', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns defaults when no settings are saved', () => {
    const settings = getAiSettings()
    expect(settings).toEqual(DEFAULT_AI_SETTINGS)
  })

  it('builds OpenAI-compatible config and normalizes gml- model prefix', () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({
      aiEngine: 'online',
      aiApiKey: 'test-key',
      aiBaseUrl: 'https://example.com/v1/',
      aiModel: 'gml-4.5-air'
    }))

    const config = AIService.getConfigs()
    expect(config).toEqual({
      aiEngine: 'online',
      apiKey: 'test-key',
      baseUrl: 'https://example.com/v1',
      model: 'glm-4.5-air'
    })
  })

  it('builds Gemini config and strips models/ prefix', () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({
      aiEngine: 'gemini',
      geminiApiKey: 'gemini-key',
      geminiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/',
      geminiModel: 'models/gemini-1.5-pro'
    }))

    const config = AIService.getConfigs()
    expect(config).toEqual({
      aiEngine: 'gemini',
      apiKey: 'gemini-key',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      model: 'gemini-1.5-pro'
    })
  })

  it('falls back to online for unknown engines', () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({ aiEngine: 'local' }))
    expect(AIService.getConfigs().aiEngine).toBe('online')
  })

  it('throws a helpful error when API key is missing', async () => {
    localStorage.setItem('resumeBuilderSettings', JSON.stringify({ aiEngine: 'online', aiApiKey: '' }))
    await expect(AIService.chatCompletion([{ role: 'user', content: 'hi' }]))
      .rejects.toThrow('请先在设置页配置 OpenAI 兼容 API Key')
  })
})
