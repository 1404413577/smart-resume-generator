<template>
  <aside class="right-preview">
    <div class="preview-header">
      <div class="preview-title">
        <div>
          <h3>简历预览</h3>
          <p>{{ resumeStore.selectedTemplate }} · A4 实时渲染</p>
        </div>
        <div v-if="!isMobile" class="zoom-controls">
          <el-button @click="$emit('zoom-out')" size="small" :icon="ZoomOut" :disabled="previewScale <= 0.5" />
          <span class="zoom-display">{{ Math.round(previewScale * 100) }}%</span>
          <el-button @click="$emit('zoom-in')" size="small" :icon="ZoomIn" :disabled="previewScale >= 1.5" />
        </div>
      </div>
      <div class="preview-actions">
        <el-tooltip
          v-if="!isMobile"
          :disabled="!isFixedLayout"
          content="当前模板为固定排版，章节顺序由模板决定"
          placement="top"
        >
          <span>
            <el-button
              @click="$emit('section-sort')"
              size="small"
              :icon="Sort"
              :disabled="isFixedLayout"
            >
              章节排序
            </el-button>
          </span>
        </el-tooltip>
        <el-button @click="$emit('export-pdf')" type="primary" size="small" :icon="Printer" :loading="isExporting">
          导出PDF
        </el-button>
        <el-button @click="$emit('export-word')" size="small" :icon="Document" :loading="isExportingWord">
          导出Word
        </el-button>
      </div>
    </div>
    <div class="preview-content">
      <div class="preview-wrapper">
        <div class="preview-container" :style="containerStyle">
          <div id="resume-preview">
            <component
              :is="currentTemplateComponent"
              :key="previewRenderKey"
              :resume-data="resumeStore.resumeData"
              :template-id="resumeStore.selectedTemplate"
            />
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { ZoomIn, ZoomOut, Sort, Printer, Document } from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'
import { getTemplate } from '@templates'
import { useWindowSize } from '@vueuse/core'

const props = defineProps({
  previewScale: { type: Number, default: 0.8 },
  isMobile: { type: Boolean, default: false },
  isExporting: { type: Boolean, default: false },
  isExportingWord: { type: Boolean, default: false }
})

defineEmits(['zoom-in', 'zoom-out', 'section-sort', 'export-pdf', 'export-word'])

const resumeStore = useResumeStore()
const { width: windowWidth } = useWindowSize()

const currentTemplateComponent = computed(() => {
  const template = getTemplate(resumeStore.selectedTemplate)
  return template?.component || null
})

const isFixedLayout = computed(() => Boolean(getTemplate(resumeStore.selectedTemplate)?.fixedLayout))

const previewRenderKey = computed(() => {
  const personalInfo = resumeStore.resumeData.personalInfo || {}
  return [
    resumeStore.selectedTemplate,
    personalInfo.photoPosition || 'center',
    personalInfo.photo ? 'has-photo' : 'no-photo'
  ].join(':')
})

const containerStyle = computed(() => {
  let scale = props.previewScale

  if (props.isMobile) {
    const padding = 40
    const availableWidth = windowWidth.value - padding
    const a4WidthInPx = 210 * 3.7795
    scale = availableWidth / a4WidthInPx
  }

  return {
    transform: `scale(${scale})`,
    transformOrigin: 'top center'
  }
})
</script>

<style scoped>
.right-preview {
  background: #eef1f5;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

.preview-header {
  padding: 14px 18px;
  background: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  margin-right: 16px;
}

.preview-title h3 {
  font-size: 16px;
  font-weight: 650;
  color: #303133;
  margin: 0;
}

.preview-title p {
  margin: 4px 0 0;
  color: #909399;
  font-size: 12px;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: #f5f7fa;
  border-radius: 6px;
}

.zoom-display {
  font-size: 12px;
  color: #606266;
  min-width: 35px;
  text-align: center;
  font-weight: 500;
}

.preview-content {
  flex: 1;
  overflow: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 600px;
}

.preview-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
  min-height: 297mm;
}

.preview-container {
  background: white;
  box-shadow: 0 18px 40px rgba(31, 41, 55, 0.16);
  border-radius: 4px;
  overflow: visible;
  width: 210mm;
  max-width: 210mm;
}

@media (max-width: 768px) {
  .right-preview {
    width: 100% !important;
    min-width: 100% !important;
    max-width: 100% !important;
    height: 100% !important;
    border-right: none;
    overflow-y: auto;
  }

  .preview-header {
    align-items: stretch;
    flex-direction: column;
  }

  .preview-title {
    margin-right: 0;
  }

  .preview-content {
    padding: 10px;
    background: #f5f7fa;
  }

  .preview-container {
    margin: 0 auto;
  }
}
</style>
