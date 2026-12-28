/**
 * AI 引擎客户端：读取用户配置并调用 OpenAI 兼容接口或 Gemini。
 * 简历业务函数位于 aiService.js。
 */


const DEFAULT_TIMEOUT_MS = 120000
const SETTINGS_STORAGE_KEY = 'resumeBuilderSettings'

export const DEFAULT_AI_SETTINGS = {
  aiEngine: import.meta.env.VITE_AI_ENGINE || (import.meta.env.VITE_GEMINI_API_KEY ? 'gemini' : 'online'),
  aiApiKey: import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.VITE_GLM_API_KEY || import.meta.env.VITE_GML_API_KEY || '',
  aiBaseUrl: import.meta.env.VITE_OPENAI_BASE_URL || import.meta.env.VITE_GLM_API_URL || import.meta.env.VITE_GML_API_URL || 'https://api.openai.com/v1',
  aiModel: import.meta.env.VITE_OPENAI_MODEL || import.meta.env.VITE_GLM_API_MODEL || import.meta.env.VITE_GML_API_MODEL || 'gpt-4o-mini',
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
  geminiBaseUrl: import.meta.env.VITE_GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta',
  geminiModel: import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash',
}

// 请求频率限制
let lastRequestTime = 0
const REQUEST_INTERVAL = 1000

// ---- Settings helpers ----

export function getAiSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!saved) return { ...DEFAULT_AI_SETTINGS }

    return {
      ...DEFAULT_AI_SETTINGS,
      ...JSON.parse(saved)
    }
  } catch (error) {
    console.warn('[AI Service] 读取 AI 设置失败，使用默认配置:', error)
    return { ...DEFAULT_AI_SETTINGS }
  }
}

function normalizeBaseUrl(baseUrl, fallback) {
  return String(baseUrl || fallback).replace(/\/$/, '')
}

function normalizeGeminiModel(model) {
  return String(model || DEFAULT_AI_SETTINGS.geminiModel).replace(/^models\//, '')
}

function normalizeOpenAICompatibleModel(model) {
  const value = String(model || DEFAULT_AI_SETTINGS.aiModel).trim()
  return value.startsWith('gml-') ? value.replace(/^gml-/, 'glm-') : value
}

function createTimeoutSignal(timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController()
  const timer = setTimeout(() => {
    controller.abort(new Error('AI 请求超时，请检查网络或服务状态'))
  }, timeoutMs)

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer)
  }
}

async function throttleRequest() {
  const now = Date.now()
  const timeSinceLastRequest = now - lastRequestTime
  if (timeSinceLastRequest < REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, REQUEST_INTERVAL - timeSinceLastRequest))
  }
  lastRequestTime = Date.now()
}

function messagesToGeminiPayload(messages) {
  const systemText = messages
    .filter(message => message.role === 'system')
    .map(message => message.content)
    .join('\n\n')

  const contents = messages
    .filter(message => message.role !== 'system')
    .map(message => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(message.content || '') }]
    }))

  return {
    contents: contents.length ? contents : [{ role: 'user', parts: [{ text: '' }] }],
    ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {})
  }
}

function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || []
  return parts.map(part => part.text || '').join('')
}

function toGenerationConfig(options = {}) {
  const generationConfig = {}
  if (options.temperature !== undefined) generationConfig.temperature = options.temperature
  if (options.maxTokens !== undefined) generationConfig.maxOutputTokens = options.maxTokens
  return generationConfig
}

// ---- Unified service ----

export class AIService {
  static getConfigs() {
    const settings = getAiSettings()
    const aiEngine = settings.aiEngine || DEFAULT_AI_SETTINGS.aiEngine

    if (aiEngine === 'gemini') {
      return {
        aiEngine,
        apiKey: settings.geminiApiKey || '',
        baseUrl: normalizeBaseUrl(settings.geminiBaseUrl, DEFAULT_AI_SETTINGS.geminiBaseUrl),
        model: normalizeGeminiModel(settings.geminiModel)
      }
    }

    return {
      aiEngine: 'online',
      apiKey: settings.aiApiKey || '',
      baseUrl: normalizeBaseUrl(settings.aiBaseUrl, DEFAULT_AI_SETTINGS.aiBaseUrl),
      model: normalizeOpenAICompatibleModel(settings.aiModel)
    }
  }

  static async chatCompletion(messages, onChunk = null, onProgress = null, options = {}) {
    const configs = this.getConfigs()

    if (configs.aiEngine === 'gemini') {
      return this.geminiChatCompletion(configs, messages, onChunk, options)
    }

    return this.openAICompatibleChatCompletion(configs, messages, onChunk, options)
  }

  static async openAICompatibleChatCompletion(configs, messages, onChunk, options = {}) {
    if (!configs.apiKey) {
      throw new Error('请先在设置页配置 OpenAI 兼容 API Key')
    }

    await throttleRequest()
    const apiUrl = `${configs.baseUrl}/chat/completions`
    const { signal, clear } = options.signal
      ? { signal: options.signal, clear: () => {} }
      : createTimeoutSignal(options.timeoutMs)

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${configs.apiKey}`
        },
        body: JSON.stringify({
          model: options.model || configs.model,
          messages,
          stream: !!onChunk,
          ...(options.temperature !== undefined ? { temperature: options.temperature } : {}),
          ...(options.maxTokens !== undefined ? { max_tokens: options.maxTokens } : {})
        }),
        signal
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `请求失败，状态码: ${response.status}`)
      }

      if (!onChunk) {
        const data = await response.json()
        return data.choices?.[0]?.message?.content || ''
      }

      return this.readOpenAISSE(response, onChunk)
    } finally {
      clear()
    }
  }

  static async readOpenAISSE(response, onChunk) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data: ')) continue
        const payload = trimmed.slice(6).trim()
        if (!payload || payload === '[DONE]') continue

        try {
          const data = JSON.parse(payload)
          const delta = data.choices?.[0]?.delta?.content || ''
          fullText += delta
          if (delta) onChunk(delta, fullText)
        } catch (error) {
          console.warn('OpenAI SSE 解析异常', error)
        }
      }
    }

    return fullText
  }

  static async geminiChatCompletion(configs, messages, onChunk, options = {}) {
    if (!configs.apiKey) {
      throw new Error('请先在设置页配置 Gemini API Key')
    }

    await throttleRequest()
    const action = onChunk ? 'streamGenerateContent?alt=sse' : 'generateContent'
    const apiUrl = `${configs.baseUrl}/models/${encodeURIComponent(configs.model)}:${action}&key=${encodeURIComponent(configs.apiKey)}`
      .replace(':generateContent&key=', ':generateContent?key=')

    const { signal, clear } = options.signal
      ? { signal: options.signal, clear: () => {} }
      : createTimeoutSignal(options.timeoutMs)

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...messagesToGeminiPayload(messages),
          generationConfig: toGenerationConfig(options)
        }),
        signal
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `Gemini 请求失败，状态码: ${response.status}`)
      }

      if (!onChunk) {
        const data = await response.json()
        return extractGeminiText(data)
      }

      return this.readGeminiSSE(response, onChunk)
    } finally {
      clear()
    }
  }

  static async readGeminiSSE(response, onChunk) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data: ')) continue

        try {
          const data = JSON.parse(trimmed.slice(6))
          const delta = extractGeminiText(data)
          fullText += delta
          if (delta) onChunk(delta, fullText)
        } catch (error) {
          console.warn('Gemini SSE 解析异常', error)
        }
      }
    }

    return fullText
  }

  static async generateSummary(content, onChunk = null) {
    return this.chatCompletion([
      {
        role: 'system',
        content: '你是一个擅长知识提炼的 AI 助手。请用简洁中文总结以下文档内容。'
      },
      {
        role: 'user',
        content: String(content || '').slice(0, 10000)
      }
    ], onChunk)
  }

  static async polishText(text, instruction, onChunk = null) {
    return this.chatCompletion([
      {
        role: 'system',
        content: `你是一个专业文字编辑。请根据指令处理文本，直接返回处理后的结果。指令：${instruction}`
      },
      {
        role: 'user',
        content: text
      }
    ], onChunk)
  }
}
