/**
 * 简历 AI 业务函数：对话式简历助手与连接检测。
 */

import { AIService } from './aiClient'
import { safeJsonParse } from './json'

export { AIService, getAiSettings, DEFAULT_AI_SETTINGS } from './aiClient'

async function callAI(prompt, maxTokens = 1024) {
  return AIService.chatCompletion(
    [{ role: 'user', content: prompt }],
    null,
    null,
    { maxTokens }
  )
}

async function callAIStream(prompt, onStream, maxTokens = 2048) {
  return AIService.chatCompletion(
    [{ role: 'user', content: prompt }],
    (delta) => onStream?.(delta),
    null,
    { maxTokens }
  )
}

/**
 * 检查API可用性
 * @returns {Promise<boolean|{ok: boolean, message: string}>} API是否可用
 */
export async function checkAPIAvailability() {
  try {
    await AIService.chatCompletion(
      [{ role: 'user', content: '请直接回复 OK，不要解释。' }],
      null,
      null,
      { maxTokens: 128, timeoutMs: 30000 }
    )
    return true
  } catch (error) {
    console.error('API连接测试失败:', error)
    return {
      ok: false,
      message: error?.message || '未知错误'
    }
  }
}

/**
 * 智能对话式简历生成（支持流式响应内容字段）
 * @param {Object} conversationData - 对话数据
 * @param {Function} onResponseStream - 仅针对 "response" 字段文本流的回调
 * @returns {Promise<Object>} AI回复和建议的完整JSON
 */
export async function generateConversationalResponse(conversationData, onResponseStream = null) {
  const { messages, currentStep, userProfile } = conversationData

  const prompt = `
你是一位专业的简历顾问，正在通过对话帮助用户创建和优化简历。

用户当前简历数据：
${userProfile ? JSON.stringify(userProfile, null, 2) : '暂无'}

对话历史：
${messages.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

当前步骤：${currentStep}

请根据对话历史和用户当前简历，提供：
1. 针对性的问题或建议
2. 如果信息足够，生成可直接写入简历的章节内容
3. 质量评估和改进建议

**非常重要：请必须返回标准的 JSON 格式！**
结构如下：
{
  "response": "AI回复内容（请尽量详细）",
  "suggestions": ["建议1", "建议2"],
  "questions": ["问题1", "问题2"],
  "resumeContent": {
    "section": "summary | workExperience | education | skills | projects | certifications | languages | personalInfo",
    "content": "对应章节的完整内容：summary 为字符串；workExperience/education/skills/projects/certifications/languages 为数组；personalInfo 为对象"
  },
  "qualityScore": 85,
  "improvements": ["改进建议1", "改进建议2"]
}

如果本轮没有可直接应用到简历的完整章节内容，请把 resumeContent 设为 null。
`

  let fullResponse = ''
  const streamCtx = { sentLen: 0 }

  const wrappedOnStream = (chunk) => {
    if (!onResponseStream) return
    fullResponse += chunk
    const responseMatch = fullResponse.match(/"response"\s*:\s*"((?:\\.|[^"\\])*)/s)
    if (responseMatch?.[1]) {
      const currentText = responseMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n')
      const newText = currentText.substring(streamCtx.sentLen)
      if (newText) {
        onResponseStream(newText)
        streamCtx.sentLen = currentText.length
      }
    }
  }

  const result = onResponseStream
    ? await callAIStream(prompt, wrappedOnStream, 4096)
    : await callAI(prompt, 4096)

  const fallback = {
    response: result,
    suggestions: [],
    questions: [],
    resumeContent: null,
    qualityScore: 0,
    improvements: []
  }
  const parsed = safeJsonParse(result, fallback)

  return {
    response: parsed.response || result,
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    resumeContent: parsed.resumeContent || null,
    qualityScore: Number(parsed.qualityScore) || 0,
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : []
  }
}
