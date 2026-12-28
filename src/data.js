// 模板预览使用的示例简历数据
import { normalizeResumeData } from '@/domain/resumeNormalizer'

export const sampleResumeData = normalizeResumeData({
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '138-0000-0000',
    address: '北京市朝阳区',
    website: 'https://zhangsan.dev',
    linkedin: 'linkedin.com/in/zhangsan',
    github: 'github.com/zhangsan',
    targetPosition: '前端工程师',
    photo: '',
    photoPosition: 'left',
    customFields: [
      { id: 'field-1', name: '城市', value: '北京' }
    ]
  },
  summary: '具有3年前端开发经验的工程师，熟练掌握Vue.js、React等现代前端框架，具备良好的团队协作能力和学习能力。',
  workExperience: [
    {
      id: '1',
      position: '前端工程师',
      company: '某科技公司',
      location: '北京',
      startDate: '2021-06',
      endDate: '2024-01',
      current: false,
      description: '负责公司核心产品的前端开发工作，推动组件库建设和性能优化。',
      achievements: ['重构用户管理系统，性能提升50%', '参与移动端应用开发，获用户好评']
    }
  ],
  education: [
    {
      id: '1',
      school: '某大学',
      major: '计算机科学与技术',
      degree: '本科',
      studyType: '全日制',
      startDate: '2017-09',
      endDate: '2021-06',
      current: false,
      gpa: '3.8',
      honors: '优秀毕业生',
      description: '主修计算机相关课程，成绩优异'
    }
  ],
  skills: [
    { id: '1', name: 'Vue.js', level: '高级', category: 'technical' },
    { id: '2', name: 'JavaScript', level: '高级', category: 'technical' },
    { id: '3', name: 'React', level: '中级', category: 'technical' },
    { id: '4', name: 'TypeScript', level: '中级', category: 'technical' }
  ],
  projects: [
    {
      id: '1',
      name: '企业管理系统',
      role: '前端负责人',
      description: '基于Vue.js开发的企业内部管理系统，包含用户管理、权限控制等功能。',
      technologies: ['Vue.js', 'Element Plus', 'Node.js'],
      url: 'https://example.com',
      startDate: '2023-01',
      endDate: '2023-06',
      highlights: ['使用Vue 3重构前端架构', '实现动态权限控制系统']
    }
  ],
  certifications: [
    { id: '1', name: '前端工程能力认证', issuer: '技术认证机构', date: '2023-03', score: '优秀' }
  ],
  languages: [
    { id: '1', name: '中文', level: '母语' },
    { id: '2', name: '英语', level: 'CET-6' }
  ],
  customModulesData: {}
})
