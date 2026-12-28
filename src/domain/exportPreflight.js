export const A4_HEIGHT_PX = 297 * 3.7795

export const SECTION_LABELS = {
  personalInfo: '个人信息',
  summary: '个人简介',
  workExperience: '工作经历',
  education: '教育背景',
  skills: '技能特长',
  projects: '项目经历',
  certifications: '证书荣誉',
  languages: '语言能力',
  preview: '简历预览'
}

export const getSectionLabel = (section) => SECTION_LABELS[section] || section

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function analyzeResumeForExport(resumeData, options = {}) {
  const data = resumeData || {}
  const personalInfo = data.personalInfo || {}
  const issues = []

  const addIssue = (issue) => {
    issues.push({
      severity: 'warning',
      ...issue
    })
  }

  if (!String(personalInfo.name || '').trim()) {
    addIssue({
      id: 'missing-name',
      severity: 'error',
      section: 'personalInfo',
      title: '缺少姓名',
      message: '简历还没有填写姓名，导出后招聘方无法识别。'
    })
  }

  const email = String(personalInfo.email || '').trim()
  const phone = String(personalInfo.phone || '').trim()
  if (!email && !phone) {
    addIssue({
      id: 'missing-contact',
      severity: 'error',
      section: 'personalInfo',
      title: '缺少联系方式',
      message: '至少填写邮箱或电话，方便招聘方联系。'
    })
  } else if (!email || !phone) {
    addIssue({
      id: 'partial-contact',
      severity: 'warning',
      section: 'personalInfo',
      title: '联系方式不完整',
      message: email ? '还没有填写电话。' : '还没有填写邮箱。'
    })
  }

  if (!String(personalInfo.targetPosition || '').trim()) {
    addIssue({
      id: 'missing-target-position',
      severity: 'warning',
      section: 'personalInfo',
      title: '未填写期望职位',
      message: '填写目标职位有助于招聘方快速判断匹配度。'
    })
  }

  if (!String(data.summary || '').trim()) {
    addIssue({
      id: 'empty-summary',
      severity: 'warning',
      section: 'summary',
      title: '个人简介为空',
      message: '建议用 2-3 句话概括经验、优势和目标岗位。'
    })
  }

  const workExperience = Array.isArray(data.workExperience) ? data.workExperience : []
  const projects = Array.isArray(data.projects) ? data.projects : []
  if (!workExperience.length && !projects.length) {
    addIssue({
      id: 'empty-experience',
      severity: 'warning',
      section: 'workExperience',
      title: '没有工作或项目经历',
      message: '至少补充一段工作经历或项目经历，让简历更有说服力。'
    })
  }

  const skills = Array.isArray(data.skills) ? data.skills : []
  if (!skills.length) {
    addIssue({
      id: 'empty-skills',
      severity: 'warning',
      section: 'skills',
      title: '技能特长为空',
      message: '补充与目标岗位相关的技能关键词，有助于通过 ATS 筛选。'
    })
  }

  const photo = String(personalInfo.photo || '')
  if (photo.length > 1_500_000) {
    addIssue({
      id: 'large-photo',
      severity: 'warning',
      section: 'personalInfo',
      title: '头像图片较大',
      message: `头像数据约 ${formatBytes(photo.length)}，可能导致导出变慢或 PDF 体积过大。`
    })
  }

  const previewHeightPx = Number(options.previewHeightPx)
  if (Number.isFinite(previewHeightPx) && previewHeightPx > A4_HEIGHT_PX * 1.02) {
    const pages = Math.max(2, Math.ceil(previewHeightPx / A4_HEIGHT_PX))
    addIssue({
      id: 'content-overflow',
      severity: 'warning',
      section: 'preview',
      title: '内容可能超过 1 页',
      message: `当前预览高度约 ${pages} 页，导出后可能自动分页。`,
      meta: { pages, previewHeightPx }
    })
  }

  return {
    issues,
    errors: issues.filter(issue => issue.severity === 'error'),
    warnings: issues.filter(issue => issue.severity === 'warning'),
    hasIssues: issues.length > 0
  }
}

export function diagnoseExportError(error, context = {}) {
  const type = context.type === 'word' ? 'word' : 'pdf'
  const name = error?.name || ''
  const rawMessage = error?.message || String(error || '')
  const message = rawMessage.toLowerCase()

  if (/print|打印/.test(message) || name === 'NotSupportedError') {
    return {
      title: '无法打开打印对话框',
      message: '当前浏览器可能不支持打印导出，或打印功能被浏览器策略拦截。',
      suggestions: [
        '尝试使用最新版 Chrome、Edge 或 Safari 浏览器',
        '检查浏览器是否禁用了打印功能或弹窗',
        '也可以先导出 Word 版本作为备用'
      ],
      detail: rawMessage
    }
  }

  if (/quota|storage|memory|allocation|too large|内存/.test(message) || name === 'QuotaExceededError') {
    return {
      title: '导出数据过大',
      message: '简历中的图片或内容体积过大，浏览器无法完成导出。',
      suggestions: [
        '压缩或更换更小的头像图片',
        '减少过长的描述内容后重试',
        '关闭其他占用内存的标签页后再导出'
      ],
      detail: rawMessage
    }
  }

  if (/security|not allowed|permission|blocked|拦截/.test(message) || name === 'SecurityError' || name === 'NotAllowedError') {
    return {
      title: '导出被浏览器拦截',
      message: '浏览器安全策略阻止了本次导出操作。',
      suggestions: [
        '检查地址栏是否提示弹窗或下载被拦截，并允许本站点操作',
        '关闭广告拦截插件后重试',
        '尝试直接使用浏览器菜单中的“打印”功能'
      ],
      detail: rawMessage
    }
  }

  if (/import|module|chunk|fetch|network|加载/.test(message)) {
    return {
      title: '导出模块加载失败',
      message: '导出所需的资源没有加载成功，可能是网络中断或缓存异常。',
      suggestions: [
        '检查网络连接后重试',
        '刷新页面后再次导出',
        '如果使用了离线模式，请先联网加载导出模块'
      ],
      detail: rawMessage
    }
  }

  if (/blob|download|createobjecturl|下载/.test(message)) {
    return {
      title: '文件下载失败',
      message: '浏览器没有成功创建下载文件。',
      suggestions: [
        '检查浏览器是否允许本站点下载文件',
        '关闭无痕模式或下载拦截插件后重试',
        '尝试更换浏览器'
      ],
      detail: rawMessage
    }
  }

  if (type === 'word') {
    return {
      title: 'Word 导出失败',
      message: '生成 Word 文件时出现异常。',
      suggestions: [
        '刷新页面后重试',
        '检查简历中是否包含异常字符或过大的图片',
        '可以先导出 PDF 作为备用'
      ],
      detail: rawMessage
    }
  }

  return {
    title: 'PDF 导出失败',
    message: '浏览器没有完成打印调用。',
    suggestions: [
      '刷新页面后重试',
      '检查浏览器是否允许本站点打开打印对话框',
      '尝试使用最新版 Chrome、Edge 或 Safari 浏览器'
    ],
    detail: rawMessage
  }
}
