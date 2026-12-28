/**
 * 简历 AI 业务函数：基于 aiClient 的 chatCompletion 封装具体场景。
 */

import { AIService, getAiSettings } from './aiClient'
import { safeJsonParse } from './json'
import { normalizeResumeData } from '@/domain/resumeNormalizer'
import { CAREER_TEMPLATES, getTemplateForCareer } from './careerTemplates'

export { AIService, getAiSettings, DEFAULT_AI_SETTINGS } from './aiClient'

/**
 * 兼容旧调用名：底层已切换为统一 AIService。
 * @param {string} prompt
 * @param {number} maxTokens
 * @returns {Promise<string>}
 */
export async function callGeminiAPI(prompt, maxTokens = 1024) {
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
 * 生成个人简介
 * @param {Object} personalInfo - 个人信息
 * @param {string} targetPosition - 目标职位
 * @returns {Promise<string>} 生成的个人简介
 */
export async function generatePersonalSummary(personalInfo, targetPosition = '') {
  const prompt = `
请为以下个人信息生成一份专业的个人简介，要求简洁有力，突出核心优势：

个人信息：
- 姓名：${personalInfo.name || '求职者'}
- 邮箱：${personalInfo.email || ''}
- 电话：${personalInfo.phone || ''}
- 地址：${personalInfo.address || ''}
- 目标职位：${targetPosition || personalInfo.targetPosition || '相关职位'}

要求：
1. 字数控制在100-150字
2. 突出专业技能和工作经验
3. 体现职业目标和发展方向
4. 语言专业、积极正面
5. 适合中国求职市场

请直接返回生成的个人简介内容，不要包含其他说明文字。
`

  return callGeminiAPI(prompt)
}

/**
 * 优化工作经历描述
 * @param {Object} workExperience - 工作经历信息
 * @returns {Promise<Array>} 优化后的职责描述数组
 */
export async function optimizeWorkExperience(workExperience) {
  const prompt = `
请为以下工作经历生成专业的职责描述，要求突出成果和贡献：

工作信息：
- 职位：${workExperience.jobTitle || workExperience.position || ''}
- 公司：${workExperience.company || ''}
- 工作时间：${workExperience.startDate || ''} - ${workExperience.endDate || '至今'}
- 地点：${workExperience.location || ''}
- 当前职责：${workExperience.responsibilities?.join('；') || workExperience.description || ''}

要求：
1. 生成3-5条职责描述
2. 使用动作词开头（如：负责、主导、完成、优化等）
3. 尽量量化成果（如：提升XX%、管理XX人团队、完成XX项目等）
4. 突出专业技能和业务价值
5. 语言简洁专业

请以JSON数组格式返回，例如：["职责描述1", "职责描述2", "职责描述3"]
只返回JSON数组，不要包含其他文字。
`

  const result = await callGeminiAPI(prompt)
  const parsed = safeJsonParse(result, null)
  if (Array.isArray(parsed)) return parsed
  return result.split('\n').filter(line => line.trim()).map(line => line.replace(/^[-•\d.]\s*/, '').trim())
}

/**
 * 推荐技能特长
 * @param {string} industry - 行业领域
 * @param {string} position - 职位
 * @param {Array} currentSkills - 当前技能列表
 * @returns {Promise<Object>} 推荐的技能分类
 */
export async function recommendSkills(industry = '', position = '', currentSkills = []) {
  const currentSkillsText = currentSkills.map(skill => skill.name || skill).join('、')

  const prompt = `
请为以下职位推荐相关的技能特长，分为技术技能、软技能和语言技能：

职位信息：
- 行业：${industry || '通用'}
- 职位：${position || '通用职位'}
- 现有技能：${currentSkillsText || '无'}

要求：
1. 推荐与职位高度相关的技能
2. 避免重复现有技能
3. 技术技能：具体的工具、技术、平台等
4. 软技能：沟通、领导、分析等能力
5. 语言技能：英语、其他外语等

请以JSON格式返回，格式如下：
{
  "technical": ["技能1", "技能2", "技能3"],
  "soft": ["技能1", "技能2", "技能3"],
  "language": ["技能1", "技能2"]
}

只返回JSON对象，不要包含其他文字。
`

  const result = await callGeminiAPI(prompt)
  const parsed = safeJsonParse(result, { technical: [], soft: [], language: [] })
  return { technical: parsed.technical || [], soft: parsed.soft || [], language: parsed.language || [] }
}

/**
 * 完善项目经历描述
 * @param {Object} project - 项目信息
 * @returns {Promise<Object>} 完善后的项目描述
 */
export async function enhanceProjectDescription(project) {
  const prompt = `
请为以下项目经历生成专业的描述和亮点：

项目信息：
- 项目名称：${project.name || ''}
- 项目描述：${project.description || ''}
- 技术栈：${project.technologies?.join('、') || ''}
- 项目链接：${project.url || ''}
- 时间：${project.startDate || ''} - ${project.endDate || ''}

要求：
1. 优化项目描述，突出项目价值和技术难点
2. 生成3-5个项目亮点
3. 突出个人贡献和技术能力
4. 量化项目成果（如性能提升、用户增长等）
5. 语言专业简洁

请以JSON格式返回：
{
  "description": "优化后的项目描述",
  "highlights": ["亮点1", "亮点2", "亮点3"]
}

只返回JSON对象，不要包含其他文字。
`

  const result = await callGeminiAPI(prompt)
  const parsed = safeJsonParse(result, { description: project.description || '', highlights: [] })
  return { description: parsed.description || project.description || '', highlights: parsed.highlights || [] }
}

/**
 * 职业模板配置
 */
/**
 * 生成完整的AI简历
 * @param {Object} options - 生成选项
 * @returns {Promise<Object>} 生成的完整简历数据
 */

export async function generateCompleteResume(options) {
  const { career, name, experience, education, companies = [], requirements = '' } = options
  const template = getTemplateForCareer(career, career)

  const prompt = `
请为以下信息生成一份完整的专业简历，要求内容真实可信、结构清晰、突出亮点：

基本信息：
- 姓名：${name}
- 目标职位：${template.name}
- 工作年限：${experience}年
- 教育背景：${education}
- 目标公司类型：${companies.join('、') || '互联网公司'}
- 特殊要求：${requirements || '无'}

请生成以下内容并以JSON格式返回：
{
  "personalInfo": {
    "name": "${name}",
    "email": "示例邮箱",
    "phone": "示例电话",
    "address": "示例地址",
    "targetPosition": "${template.name}"
  },
  "summary": "个人简介（100-150字）",
  "workExperience": [
    {
      "jobTitle": "职位名称",
      "position": "职位名称",
      "company": "公司名称",
      "location": "工作地点",
      "startDate": "开始时间",
      "endDate": "结束时间",
      "current": false,
      "responsibilities": ["职责1", "职责2", "职责3"],
      "description": "工作描述",
      "achievements": ["成就1", "成就2"]
    }
  ],
  "education": [
    {
      "degree": "学位",
      "major": "专业",
      "studyType": "学习形式，如全日制或非全日制",
      "school": "学校名称",
      "graduationDate": "毕业时间",
      "startDate": "开始时间",
      "endDate": "结束时间",
      "gpa": "成绩"
    }
  ],
  "skills": [
    {
      "name": "技能名称",
      "level": "熟练",
      "category": "技能分类"
    }
  ],
  "projects": [
    {
      "name": "项目名称",
      "description": "项目描述",
      "technologies": ["技术1", "技术2"],
      "highlights": ["亮点1", "亮点2"]
    }
  ]
}

要求：
1. 内容要符合${template.name}的职业特点
2. 工作经历要体现职业发展轨迹
3. 技能要与职位匹配
4. 项目经历要突出技术能力和业务价值
5. 所有时间格式使用 YYYY-MM
6. 只返回JSON，不要其他文字

请确保返回的是有效的JSON格式。
`

  const result = await callGeminiAPI(prompt, 4096)
  const resumeData = safeJsonParse(result, null)
  if (resumeData) return validateAndEnhanceResumeData(resumeData, template, options)
  console.warn('AI返回内容不是有效JSON，使用模板生成')
  return generateResumeFromTemplate(options, template)
}

/**
 * 验证和增强简历数据
 */
function validateAndEnhanceResumeData(data, template, options = {}) {
  const enhanced = {
    personalInfo: {
      name: data.personalInfo?.name || options.name || '姓名',
      email: data.personalInfo?.email || 'example@email.com',
      phone: data.personalInfo?.phone || '138-0000-0000',
      address: data.personalInfo?.address || '北京市',
      targetPosition: data.personalInfo?.targetPosition || template.name,
      ...data.personalInfo
    },
    summary: data.summary || template.summary.replace('{experience}', options.experience || '3'),
    workExperience: Array.isArray(data.workExperience) ? data.workExperience : [],
    education: Array.isArray(data.education) ? data.education : [],
    skills: Array.isArray(data.skills) && data.skills.length
      ? data.skills
      : template.skills.map(skill => ({ name: skill, level: '熟练', category: '专业技能' })),
    projects: Array.isArray(data.projects) ? data.projects : []
  }

  enhanced.workExperience = enhanced.workExperience.map(work => ({
    ...work,
    position: work.position || work.jobTitle || '',
    jobTitle: work.jobTitle || work.position || '',
    description: work.description || work.responsibilities?.join('\n') || '',
    achievements: work.achievements || work.responsibilities || []
  }))

  return normalizeResumeData(enhanced)
}

/**
 * 从模板生成简历数据（备用方案）
 */
function generateResumeFromTemplate(options, template) {
  const { name, experience, education } = options

  return normalizeResumeData({
    personalInfo: {
      name,
      email: `${String(name || 'user').toLowerCase().replace(/\s+/g, '')}@email.com`,
      phone: '138-0000-0000',
      address: '北京市朝阳区',
      targetPosition: template.name
    },
    summary: template.summary.replace('{experience}', experience || '3'),
    workExperience: [
      {
        jobTitle: template.name,
        position: template.name,
        company: '科技有限公司',
        location: '北京',
        startDate: '2022-01',
        endDate: '2024-01',
        current: false,
        responsibilities: template.workTemplate.responsibilities,
        description: template.workTemplate.responsibilities.join('\n'),
        achievements: template.workTemplate.responsibilities
      }
    ],
    education: [
      {
        degree: '本科',
        major: '计算机科学与技术',
        studyType: '全日制',
        school: education || '示例大学',
        graduationDate: '2022-06',
        startDate: '2018-09',
        endDate: '2022-06',
        gpa: '3.5'
      }
    ],
    skills: template.skills.map(skill => ({
      name: skill,
      level: '熟练',
      category: '专业技能'
    })),
    projects: [
      {
        name: '示例项目',
        description: '这是一个展示专业能力的示例项目',
        technologies: template.skills.slice(0, 3),
        highlights: ['完成核心功能交付', '提升业务处理效率']
      }
    ]
  })
}

/**
 * 检查API可用性
 * @returns {Promise<boolean>} API是否可用
 */
export async function checkAPIAvailability() {
  try {
    const configs = AIService.getConfigs()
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
你是一位专业的简历顾问，正在通过对话帮助用户创建完美的简历。

用户档案：
${userProfile ? JSON.stringify(userProfile, null, 2) : '暂无'}

对话历史：
${messages.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

当前步骤：${currentStep}

请根据对话历史和用户档案，提供：
1. 针对性的问题或建议
2. 如果信息足够，生成相应的简历内容
3. 质量评估和改进建议

**非常重要：请必须返回标准的 JSON 格式！**
结构如下：
{
  "response": "AI回复内容（请尽量详细）",
  "suggestions": ["建议1", "建议2"],
  "questions": ["问题1", "问题2"],
  "resumeContent": {
    "section": "章节名称",
    "content": "根据当前对话新生成的或修改的简历JSON对象"
  },
  "qualityScore": 85,
  "improvements": ["改进建议1", "改进建议2"]
}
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
    : await callGeminiAPI(prompt, 4096)

  const fallback = {
    response: result,
    suggestions: [],
    questions: [],
    resumeContent: null,
    qualityScore: 0,
    improvements: []
  }
  return safeJsonParse(result, fallback)
}

/**
 * 简历质量评分和分析
 * @param {Object} resumeData - 简历数据
 * @returns {Promise<Object>} 质量分析结果
 */
export async function analyzeResumeQuality(resumeData) {
  const prompt = `
请分析以下简历的质量，并提供详细的评分和改进建议：

简历数据：
${JSON.stringify(resumeData, null, 2)}

请返回JSON格式的分析结果：
{
  "overallScore": 85,
  "scores": {
    "completeness": 90,
    "relevance": 80,
    "clarity": 85,
    "impact": 75,
    "formatting": 95
  },
  "strengths": ["优势1", "优势2"],
  "weaknesses": ["不足1", "不足2"],
  "improvements": [
    {
      "section": "章节名称",
      "issue": "问题描述",
      "suggestion": "改进建议",
      "priority": "high|medium|low"
    }
  ],
  "keywords": ["关键词1", "关键词2"],
  "missingElements": ["缺失元素1", "缺失元素2"]
}
`

  const result = await callGeminiAPI(prompt, 4096)
  return safeJsonParse(result, {
    overallScore: 0,
    scores: { completeness: 0, relevance: 0, clarity: 0, impact: 0, formatting: 0 },
    strengths: [],
    weaknesses: [],
    improvements: [],
    keywords: [],
    missingElements: []
  })
}

/**
 * JD匹配度分析
 * @param {Object} params - 分析参数
 * @returns {Promise<Object>} 匹配度分析结果
 */
export async function analyzeJobMatch(params) {
  const { resumeData, jobDescription } = params

  const prompt = `
请分析简历与职位描述的匹配度：

简历数据：
${JSON.stringify(resumeData, null, 2)}

职位描述：
${jobDescription}

请返回JSON格式的匹配度分析：
{
  "matchScore": 78,
  "matchedSkills": ["技能1", "技能2"],
  "missingSkills": ["缺失技能1", "缺失技能2"],
  "recommendations": [
    {
      "type": "add_skill",
      "content": "建议添加的技能",
      "reason": "原因说明"
    }
  ],
  "keywordOptimization": [
    {
      "original": "原始表述",
      "optimized": "优化后表述",
      "reason": "优化原因"
    }
  ],
  "sectionPriority": {
    "skills": "high",
    "experience": "medium",
    "education": "low"
  }
}
`

  const result = await callGeminiAPI(prompt, 4096)
  return safeJsonParse(result, {
    matchScore: 0,
    matchedSkills: [],
    missingSkills: [],
    recommendations: [],
    keywordOptimization: [],
    sectionPriority: {}
  })
}

/**
 * 智能内容优化
 * @param {Object} params - 优化参数
 * @returns {Promise<Object>} 优化结果
 */
export async function optimizeContent(params) {
  const { content, section, context } = params

  const prompt = `
请优化以下简历内容：

章节：${section}
原始内容：${content}
上下文：${context ? JSON.stringify(context) : '无'}

请返回JSON格式的优化结果：
{
  "optimizedContent": "优化后的内容",
  "improvements": ["改进点1", "改进点2"],
  "alternatives": ["替代方案1", "替代方案2"],
  "keywords": ["关键词1", "关键词2"],
  "tone": "professional|creative|technical",
  "impactScore": 85
}
`

  const result = await callGeminiAPI(prompt, 2048)
  return safeJsonParse(result, {
    optimizedContent: content,
    improvements: [],
    alternatives: [],
    keywords: [],
    tone: 'professional',
    impactScore: 0
  })
}

/**
 * 获取支持的职业类型列表
 * @returns {Array} 职业类型列表
 */
export function getSupportedCareers() {
  return Object.keys(CAREER_TEMPLATES).map(key => ({
    id: key,
    name: CAREER_TEMPLATES[key].name,
    skills: CAREER_TEMPLATES[key].skills
  }))
}

/**
 * 导出 AI 服务对象供命名空间式调用
 */
export const aiService = {
  AIService,
  getAiSettings,
  callGeminiAPI,
  generatePersonalSummary,
  optimizeWorkExperience,
  recommendSkills,
  enhanceProjectDescription,
  generateCompleteResume,
  checkAPIAvailability,
  generateConversationalResponse,
  analyzeResumeQuality,
  analyzeJobMatch,
  optimizeContent,
  getSupportedCareers
}
