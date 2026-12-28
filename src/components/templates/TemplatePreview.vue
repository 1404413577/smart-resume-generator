<template>
  <div class="template-preview-wrap" :style="wrapStyle">
    <div class="scale-container" :style="scaleContainerStyle">
      <component
        v-if="template?.component"
        :is="template.component"
        :resume-data="previewResumeData"
        :template-id="template.id"
        render-mode="thumbnail"
        v-bind="template.config ? { config: template.config } : {}"
        class="template-inner"
      />
      <div v-else class="preview-placeholder">
        <el-icon><Document /></el-icon>
        <span>{{ template?.name || '预览' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { normalizeResumeData } from '@/domain/resumeNormalizer'
import { sampleResumeData } from '@/data'

const props = defineProps({
  template: {
    type: Object,
    required: true
  },
  width: {
    type: Number,
    default: 220 // 卡片宽度 px
  },
  height: {
    type: Number,
    default: null
  },
  scale: {
    type: Number,
    default: null
  },
  resumeData: {
    type: Object,
    default: null
  },
  useSampleData: {
    type: Boolean,
    default: true
  }
})

// A4 尺寸（96dpi，1mm ≈ 3.7795px）
const A4_W_PX = 794   // 210mm in px
const A4_H_PX = 1123  // 297mm in px

const scale = computed(() => {
  if (props.scale) return props.scale

  const widthScale = props.width / A4_W_PX
  const heightScale = props.height ? props.height / A4_H_PX : widthScale
  return Math.min(widthScale, heightScale)
})

const scaledWidth = computed(() => Math.round(A4_W_PX * scale.value))
const scaledHeight = computed(() => Math.round(A4_H_PX * scale.value))
const previewWidth = computed(() => props.scale ? scaledWidth.value : props.width)
const previewHeight = computed(() => props.height || scaledHeight.value)
const previewOffsetX = computed(() => Math.max(0, Math.round((previewWidth.value - scaledWidth.value) / 2)))
const previewOffsetY = computed(() => Math.max(0, Math.round((previewHeight.value - scaledHeight.value) / 2)))

// 外层容器：固定宽高，overflow hidden 裁掉底部
const wrapStyle = computed(() => ({
  width: `${previewWidth.value}px`,
  height: `${previewHeight.value}px`,
  overflow: 'hidden',
  position: 'relative',
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  border: '1px solid #e5e7eb'
}))

// 缩放容器：真实 A4 尺寸，transform 缩放到卡片大小
const scaleContainerStyle = computed(() => ({
  width: `${A4_W_PX}px`,
  height: `${A4_H_PX}px`,
  transformOrigin: 'top left',
  transform: `scale(${scale.value})`,
  position: 'absolute',
  top: `${previewOffsetY.value}px`,
  left: `${previewOffsetX.value}px`,
  pointerEvents: 'none'
}))

const hasUsableResumeData = (data) => {
  if (!data) return false
  return Boolean(
    data.personalInfo?.name ||
    data.summary ||
    data.workExperience?.length ||
    data.education?.length ||
    data.skills?.length ||
    data.projects?.length
  )
}

const templateProfiles = {
  classic: {
    targetPosition: '行政主管',
    summary: '重视流程、规范和稳定交付，具备扎实的组织协调与文档管理经验。',
    photoPosition: 'center'
  },
  compact: {
    targetPosition: '资深工程师',
    summary: '经历丰富，擅长在有限篇幅内呈现核心项目、技术栈与量化成果。',
    photoPosition: 'left'
  },
  executive: {
    targetPosition: '业务总监',
    summary: '具备团队管理和经营分析经验，强调战略拆解、结果负责和组织协同。',
    photoPosition: 'left'
  },
  academic: {
    targetPosition: '研究助理',
    summary: '具备研究写作、数据整理和项目协作经验，关注论证严谨性与材料完整度。',
    photoPosition: 'center'
  },
  'ats-clean': {
    targetPosition: '财务专员',
    summary: '黑白简洁结构，突出基础信息、经历和技能，适合系统筛选与正式投递。',
    photoPosition: 'left'
  },
  timeline: {
    targetPosition: '项目经理',
    summary: '以时间线梳理职业路径，突出关键节点、项目推进和可验证成果。',
    photoPosition: 'right'
  },
  'portrait-column': {
    targetPosition: '客户成功经理',
    summary: '头像自适应模板：有头像时保留专门形象区，没有头像时自动收拢为文字主导页眉。',
    photoPosition: 'center',
    photo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 144"%3E%3Crect width="120" height="144" fill="%23e5e7eb"/%3E%3Ccircle cx="60" cy="52" r="25" fill="%239ca3af"/%3E%3Cpath d="M24 125c6-28 66-28 72 0" fill="%239ca3af"/%3E%3C/svg%3E'
  },
  editorial: {
    targetPosition: '内容运营',
    summary: '重视内容策划、品牌表达和阅读体验，擅长把复杂信息整理成有节奏的叙事。',
    photoPosition: 'right'
  },
  'tech-grid': {
    targetPosition: '全栈工程师',
    summary: '关注工程质量、系统设计和性能优化，习惯用数据验证技术方案的实际效果。',
    photoPosition: 'left'
  }
}

const previewResumeData = computed(() => {
  const baseData = !props.useSampleData && hasUsableResumeData(props.resumeData)
    ? props.resumeData
    : sampleResumeData
  const profile = templateProfiles[props.template?.id] || {
    targetPosition: '前端工程师',
    summary: sampleResumeData.summary,
    photoPosition: 'left'
  }
  const normalized = normalizeResumeData(baseData)

  return normalizeResumeData({
    ...normalized,
    personalInfo: {
      ...normalized.personalInfo,
      targetPosition: profile.targetPosition,
      photoPosition: profile.photoPosition,
      photo: profile.photo ?? normalized.personalInfo.photo
    },
    summary: profile.summary
  })
})

</script>

<style scoped>
.template-preview-wrap {
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
  flex-shrink: 0;
}

.template-preview-wrap:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.scale-container {
  user-select: none;
}

.template-inner {
  width: 100%;
  background: white;
}

.preview-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #f8f9fa;
  color: #909399;
  font-size: 14px;
}

.preview-placeholder :deep(.el-icon) {
  font-size: 32px;
}
</style>
