export const CAREER_TEMPLATES = {
  'software-engineer': {
    name: '软件工程师',
    skills: ['JavaScript', 'Python', 'React', 'Node.js', 'Git', 'Docker'],
    summary: '具有{experience}年软件开发经验的工程师，精通前后端开发技术栈，具备良好的编程习惯和团队协作能力。',
    workTemplate: {
      responsibilities: [
        '参与系统架构设计和技术选型，确保项目技术方案的可行性',
        '负责核心功能模块的开发和维护，保证代码质量和性能',
        '与产品经理和设计师协作，将需求转化为技术实现',
        '参与代码审查和技术分享，提升团队整体技术水平',
        '优化系统性能，解决生产环境中的技术问题'
      ]
    }
  },
  'product-manager': {
    name: '产品经理',
    skills: ['产品规划', '需求分析', '原型设计', '协作评审', '数据分析', '项目管理'],
    summary: '拥有{experience}年产品管理经验，擅长用户需求分析和产品规划，具备敏锐的市场洞察力和优秀的跨部门协调能力。',
    workTemplate: {
      responsibilities: [
        '负责产品需求调研和分析，制定产品发展规划和路线图',
        '设计产品功能和用户体验，输出详细的产品需求文档',
        '协调开发、设计、测试等团队，推进产品按时上线',
        '分析产品数据和用户反馈，持续优化产品功能和体验',
        '跟踪竞品动态和市场趋势，为产品决策提供数据支持'
      ]
    }
  },
  'ui-designer': {
    name: 'UI设计师',
    skills: ['界面设计工具', '原型设计', '用户体验', '视觉设计', '设计系统', '可用性测试'],
    summary: '具有{experience}年UI/UX设计经验的设计师，擅长用户界面设计和交互体验优化，对设计趋势敏感，追求完美的视觉效果。',
    workTemplate: {
      responsibilities: [
        '负责产品界面设计和交互原型制作，确保设计的可用性',
        '制定和维护设计规范，保证产品视觉风格的一致性',
        '与产品经理和开发工程师协作，确保设计方案的落地',
        '进行用户研究和可用性测试，持续优化用户体验',
        '跟踪设计趋势和最佳实践，提升设计质量和效率'
      ]
    }
  },
  'marketing-specialist': {
    name: '市场营销专员',
    skills: ['数字营销', 'SEO/SEM', '内容营销', '社交媒体', '数据分析', '品牌推广'],
    summary: '拥有{experience}年市场营销经验，精通数字营销和品牌推广，具备敏锐的市场洞察力和创新的营销思维。',
    workTemplate: {
      responsibilities: [
        '制定和执行市场营销策略，提升品牌知名度和市场份额',
        '管理多渠道营销活动，包括线上线下推广和社交媒体运营',
        '分析市场数据和竞争对手，为营销决策提供数据支持',
        '与销售团队协作，制定销售支持材料和培训内容',
        '监控营销效果和ROI，持续优化营销策略和执行方案'
      ]
    }
  },
  'data-analyst': {
    name: '数据分析师',
    skills: ['Python', 'SQL', 'Tableau', 'Excel', '统计分析', '机器学习'],
    summary: '具有{experience}年数据分析经验，精通数据挖掘和统计分析，能够从数据中发现业务洞察，为决策提供有力支持。',
    workTemplate: {
      responsibilities: [
        '收集、清洗和分析业务数据，建立数据分析模型和指标体系',
        '制作数据报表和可视化图表，为业务团队提供数据支持',
        '进行用户行为分析和市场趋势研究，发现业务增长机会',
        '与业务团队协作，将数据洞察转化为可执行的业务策略',
        '优化数据处理流程，提升数据分析的效率和准确性'
      ]
    }
  }
}

export function getTemplateForCareer(career, fallbackName = '通用职位') {
  if (CAREER_TEMPLATES[career]) return CAREER_TEMPLATES[career]

  return {
    name: fallbackName || career || '通用职位',
    skills: ['沟通能力', '项目管理', '数据分析', '问题解决', '团队协作'],
    summary: '具有{experience}年相关经验，具备扎实的专业能力和良好的团队协作意识，能够快速理解业务目标并推动结果落地。',
    workTemplate: {
      responsibilities: [
        '负责核心工作任务规划与执行，确保业务目标按期达成',
        '协调跨部门资源，推动项目流程优化和效率提升',
        '沉淀工作方法和最佳实践，提升团队协作质量'
      ]
    }
  }
}
