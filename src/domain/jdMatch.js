const SKILL_KEYWORDS = [
  'JavaScript', 'TypeScript', 'Vue', 'Vue.js', 'React', 'Angular', 'HTML', 'CSS', 'Sass', 'Less',
  'Tailwind', 'Webpack', 'Vite', 'Node.js', 'Express', 'NestJS', 'Next.js', 'Nuxt', '小程序', 'uni-app',
  'Flutter', 'React Native', 'Electron', 'Java', 'Spring', 'Spring Boot', 'Go', 'Golang', 'Python',
  'Django', 'Flask', 'FastAPI', 'C++', 'C#', 'PHP', 'Laravel', 'Ruby', 'Rust', 'Kotlin', 'Swift',
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Kafka', 'RabbitMQ', 'Docker',
  'Kubernetes', 'K8s', 'Linux', 'Git', 'CI/CD', 'Jenkins', 'AWS', 'Azure', 'GCP', '阿里云', '腾讯云',
  '微服务', '分布式', '高并发', 'RESTful', 'GraphQL', 'gRPC', '数据分析', '数据挖掘', '机器学习',
  '深度学习', 'NLP', '自然语言处理', '计算机视觉', '推荐系统', '大模型', 'LLM', 'Prompt', 'RAG',
  'PyTorch', 'TensorFlow', 'Spark', 'Hadoop', 'Hive', 'Flink', 'Tableau', 'Power BI', 'Excel',
  '产品设计', '需求分析', '用户研究', '原型设计', 'Axure', 'Figma', 'Sketch', 'Photoshop',
  'Illustrator', 'UI设计', 'UX设计', '交互设计', '视觉设计', '项目管理', '敏捷开发', 'Scrum',
  '增长', '运营', '市场营销', '品牌', '文案', 'SEO', 'SEM', '新媒体', '用户增长', '商业化',
  'A/B测试', '沟通能力', '团队协作', '问题解决', '学习能力', '责任心', '抗压能力', '英语', '日语',
  '普通话', '领导力', '跨部门协作', '需求评审', '技术方案', '架构设计', '性能优化', '代码审查',
  '单元测试', '自动化测试', '测试用例', '质量保障', 'B端', 'C端', 'SaaS', 'PaaS', 'IaaS'
]

const UNIQUE_KEYWORDS = [...new Set(SKILL_KEYWORDS)].sort((a, b) => b.length - a.length)

const ENGLISH_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'are', 'our', 'will', 'have', 'has', 'this', 'that',
  'from', 'they', 'their', 'can', 'all', 'not', 'but', 'job', 'work', 'team', 'role', 'years',
  'year', 'experience', 'ability', 'skills', 'skill', 'good', 'strong', 'plus', 'etc', 'using',
  'about', 'into', 'over', 'more', 'than', 'other', 'such', 'well', 'also', 'who', 'what', 'when',
  'where', 'which', 'while', 'would', 'should', 'could', 'must', 'may', 'might', 'need', 'needs',
  'responsible', 'responsibilities', 'requirements', 'preferred', 'required', 'including', 'related'
])

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isAsciiKeyword = (keyword) => /^[\x00-\x7F]+$/.test(keyword)

const keywordPattern = (keyword) => {
  const escaped = escapeRegExp(keyword)
  if (isAsciiKeyword(keyword)) {
    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z])`, 'gi')
  }
  return new RegExp(escaped, 'g')
}

export function countKeyword(text, keyword) {
  if (!text || !keyword) return 0
  const matches = String(text).match(keywordPattern(keyword))
  return matches ? matches.length : 0
}

export function extractJdKeywords(jobDescription) {
  const text = String(jobDescription || '')
  if (!text.trim()) return []

  const found = []
  for (const keyword of UNIQUE_KEYWORDS) {
    const count = countKeyword(text, keyword)
    if (count > 0) {
      const coveredByLonger = found.some(item => (
        item.keyword.length > keyword.length &&
        item.keyword.toLowerCase().startsWith(keyword.toLowerCase())
      ))
      if (!coveredByLonger) {
        found.push({ keyword, count })
      }
    }
  }

  const englishTokens = text.match(/[A-Za-z][A-Za-z0-9+#.-]{2,}/g) || []
  const tokenCounts = new Map()
  for (const token of englishTokens) {
    const normalized = token.replace(/[.,;:]+$/, '')
    const lower = normalized.toLowerCase()
    if (lower.length < 3 || ENGLISH_STOPWORDS.has(lower)) continue
    if (found.some(item => item.keyword.toLowerCase() === lower)) continue
    tokenCounts.set(normalized, (tokenCounts.get(normalized) || 0) + 1)
  }
  for (const [keyword, count] of tokenCounts.entries()) {
    if (count >= 2 || /^[A-Z]/.test(keyword)) {
      found.push({ keyword, count })
    }
  }

  return found
    .sort((a, b) => (b.count - a.count) || (b.keyword.length - a.keyword.length))
    .map(item => item.keyword)
}

export function buildResumeText(resumeData) {
  const data = resumeData || {}
  const personalInfo = data.personalInfo || {}
  const parts = [
    personalInfo.name,
    personalInfo.targetPosition,
    personalInfo.address,
    personalInfo.website,
    personalInfo.linkedin,
    personalInfo.github,
    ...(Array.isArray(personalInfo.customFields)
      ? personalInfo.customFields.flatMap(field => [field?.name, field?.value])
      : []),
    data.summary
  ]

  const pushList = (list, mapper) => {
    if (!Array.isArray(list)) return
    list.forEach(item => {
      if (!item) return
      const values = mapper(item)
      if (Array.isArray(values)) parts.push(...values)
      else parts.push(values)
    })
  }

  pushList(data.workExperience, item => [
    item.company, item.position, item.location, item.description,
    ...(Array.isArray(item.achievements) ? item.achievements : [])
  ])
  pushList(data.education, item => [
    item.school, item.major, item.degree, item.studyType, item.gpa, item.description, item.honors
  ])
  pushList(data.skills, item => [item.name, item.category, item.level, item.description])
  pushList(data.projects, item => [
    item.name, item.role, item.description,
    ...(Array.isArray(item.technologies) ? item.technologies : []),
    ...(Array.isArray(item.highlights) ? item.highlights : []),
    item.url, item.github
  ])
  pushList(data.certifications, item => [item.name, item.issuer, item.score])
  pushList(data.languages, item => [item.name, item.level])

  return parts
    .filter(value => value != null && String(value).trim())
    .map(value => String(value).trim())
    .join(' ')
}

export function analyzeAts(resumeData) {
  const data = resumeData || {}
  const personalInfo = data.personalInfo || {}
  const checks = []

  const addCheck = (id, label, status, detail) => {
    checks.push({ id, label, status, detail })
  }

  const name = String(personalInfo.name || '').trim()
  addCheck(
    'name',
    '姓名',
    name ? 'pass' : 'fail',
    name ? `已填写：${name}` : '缺少姓名，招聘方无法识别简历归属。'
  )

  const email = String(personalInfo.email || '').trim()
  const phone = String(personalInfo.phone || '').trim()
  addCheck(
    'contact',
    '联系方式',
    email || phone ? 'pass' : 'fail',
    email || phone
      ? `已填写${email ? '邮箱' : ''}${email && phone ? '和' : ''}${phone ? '电话' : ''}。`
      : '至少填写邮箱或电话。'
  )

  const targetPosition = String(personalInfo.targetPosition || '').trim()
  addCheck(
    'targetPosition',
    '目标职位',
    targetPosition ? 'pass' : 'warn',
    targetPosition ? `目标职位：${targetPosition}` : '建议填写目标职位，便于匹配岗位。'
  )

  const summary = String(data.summary || '').trim()
  addCheck(
    'summary',
    '个人简介',
    summary.length >= 30 ? 'pass' : 'warn',
    summary.length >= 30
      ? `简介长度 ${summary.length} 字。`
      : summary
        ? '简介偏短，建议补充到 30 字以上。'
        : '还没有填写个人简介。'
  )

  const workExperience = Array.isArray(data.workExperience) ? data.workExperience : []
  const hasWorkDetail = workExperience.some(item => (
    String(item?.description || '').trim() ||
    (Array.isArray(item?.achievements) && item.achievements.some(a => String(a || '').trim()))
  ))
  addCheck(
    'workExperience',
    '工作经历',
    workExperience.length && hasWorkDetail ? 'pass' : workExperience.length ? 'warn' : 'warn',
    workExperience.length
      ? hasWorkDetail ? `已填写 ${workExperience.length} 段工作经历。` : '工作经历缺少职责或成果描述。'
      : '还没有填写工作经历。'
  )

  const skills = Array.isArray(data.skills) ? data.skills : []
  addCheck(
    'skills',
    '技能特长',
    skills.length ? 'pass' : 'warn',
    skills.length ? `已填写 ${skills.length} 项技能。` : '还没有填写技能特长。'
  )

  const education = Array.isArray(data.education) ? data.education : []
  addCheck(
    'education',
    '教育背景',
    education.length ? 'pass' : 'warn',
    education.length ? `已填写 ${education.length} 段教育经历。` : '还没有填写教育背景。'
  )

  const resumeText = buildResumeText(data)
  const projects = Array.isArray(data.projects) ? data.projects : []
  const experienceText = [
    ...workExperience.flatMap(item => [
      item?.description,
      ...(Array.isArray(item?.achievements) ? item.achievements : [])
    ]),
    ...projects.flatMap(item => [
      item?.description,
      ...(Array.isArray(item?.highlights) ? item.highlights : [])
    ])
  ]
    .filter(value => value != null && String(value).trim())
    .map(value => String(value))
    .join(' ')
  const hasNumbers = /\d+(?:\.\d+)?\s*(?:%|％|万|亿|人|个|次|倍|ms|s|小时|天|月|年)?/.test(experienceText)
  addCheck(
    'quantified',
    '量化成果',
    hasNumbers ? 'pass' : 'warn',
    hasNumbers ? '经历中包含数字或量化描述。' : '建议用数字描述成果，例如“提升 30%”“管理 10 人团队”。'
  )

  const length = resumeText.length
  addCheck(
    'length',
    '内容长度',
    length >= 200 && length <= 4000 ? 'pass' : 'warn',
    length >= 200 && length <= 4000
      ? `简历文本约 ${length} 字。`
      : length < 200
        ? `简历文本仅 ${length} 字，内容可能偏少。`
        : `简历文本约 ${length} 字，内容偏长，建议精简。`
  )

  const passed = checks.filter(check => check.status === 'pass').length
  const warnings = checks.filter(check => check.status === 'warn').length
  const failed = checks.filter(check => check.status === 'fail').length

  return {
    checks,
    passed,
    warnings,
    failed,
    score: Math.round((passed * 100 + warnings * 50) / checks.length)
  }
}

export function analyzeJdMatch(resumeData, jobDescription) {
  const keywords = extractJdKeywords(jobDescription)
  const resumeText = buildResumeText(resumeData)
  const resumeLower = resumeText.toLowerCase()

  const matched = []
  const missing = []
  let totalWeight = 0
  let matchedWeight = 0

  for (const keyword of keywords) {
    const count = countKeyword(jobDescription, keyword)
    const weight = 1 + Math.min(2, Math.max(0, count - 1))
    totalWeight += weight
    const isMatched = isAsciiKeyword(keyword)
      ? countKeyword(resumeText, keyword) > 0
      : resumeLower.includes(keyword.toLowerCase())
    if (isMatched) {
      matched.push({ keyword, count, weight })
      matchedWeight += weight
    } else {
      missing.push({ keyword, count, weight })
    }
  }

  const score = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0
  const ats = analyzeAts(resumeData)
  const suggestions = []

  if (!String(jobDescription || '').trim()) {
    suggestions.push('先粘贴目标岗位的 JD，再开始分析关键词覆盖率。')
  } else if (!keywords.length) {
    suggestions.push('没有从 JD 中识别到明确关键词，建议粘贴更完整的岗位描述。')
  } else if (missing.length) {
    suggestions.push(`优先补充这些岗位关键词：${missing.slice(0, 8).map(item => item.keyword).join('、')}。`)
  }

  if (keywords.length && score < 60) {
    suggestions.push('关键词覆盖率偏低，建议对照缺失关键词补充技能、项目或工作经历。')
  } else if (keywords.length && score < 80) {
    suggestions.push('关键词覆盖率中等，可以在经历描述中自然补充缺失的硬技能。')
  }

  ats.checks
    .filter(check => check.status !== 'pass')
    .slice(0, 4)
    .forEach(check => suggestions.push(`${check.label}：${check.detail}`))

  return {
    score,
    keywords,
    matched,
    missing,
    resumeTextLength: resumeText.length,
    ats,
    suggestions
  }
}
