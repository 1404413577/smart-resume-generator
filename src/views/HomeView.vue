<template>
  <div class="home-view">
    <div class="resume-builder-container" :class="{ 'is-mobile': isMobile }">
      <WorkspaceSidebar
        v-if="!isMobile || mobileActiveTab === 'ai'"
        :modules="RESUME_MODULES"
        :workspace-links="WORKSPACE_LINKS"
        :active-module="activeModule"
        :completed-count="completedModuleCount"
        :suggestions="resumeSuggestions"
        :expanded-sections="expandedSections"
        :get-module-status="getModuleStatus"
        @select-module="handleModuleChange"
        @open-link="handleWorkspaceLink"
        @select-suggestion="handleSuggestion"
        @toggle-section="toggleSection"
      />

      <EditorPane
        v-if="!isMobile || mobileActiveTab === 'edit'"
        :active-module="activeModule"
        :current-module="currentModule"
        :status="getModuleStatus(activeModule)"
        @data-updated="updateResumeSuggestions"
      />

      <PreviewPane
        v-if="!isMobile || mobileActiveTab === 'preview'"
        :preview-scale="previewScale"
        :is-mobile="isMobile"
        :is-exporting="isExporting"
        :is-exporting-word="isExportingWord"
        @zoom-in="zoomIn"
        @zoom-out="zoomOut"
        @section-sort="showSectionSort = true"
        @export-pdf="handleExportPDF"
        @export-word="handleExportWord"
      />

      <div v-if="isMobile" class="mobile-tab-bar">
        <div class="tab-item" :class="{ active: mobileActiveTab === 'ai' }" @click="mobileActiveTab = 'ai'">
          <el-icon><AIMagic /></el-icon>
          <span>建议</span>
        </div>
        <div class="tab-item" :class="{ active: mobileActiveTab === 'edit' }" @click="mobileActiveTab = 'edit'">
          <el-icon><Edit /></el-icon>
          <span>编辑</span>
        </div>
        <div class="tab-item" :class="{ active: mobileActiveTab === 'preview' }" @click="mobileActiveTab = 'preview'">
          <el-icon><View /></el-icon>
          <span>预览</span>
        </div>
      </div>

      <SectionSortDialog
        v-model="showSectionSort"
        @order-changed="handleSectionOrderChanged"
      />

      <ExportCheckDialog
        v-model="preflightVisible"
        :issues="preflightIssues"
        :target="preflightTarget"
        :exporting="isExporting || isExportingWord"
        @confirm="confirmPreflightExport"
        @issue-click="handlePreflightIssue"
      />

      <ExportDiagnosisDialog
        v-model="diagnosisVisible"
        :diagnosis="diagnosis"
        @update:model-value="closeDiagnosis"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Edit, View, MagicStick as AIMagic } from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'
import { useResumeExport } from '@/composables/useResumeExport'
import { useResumeWorkspace, RESUME_MODULES, WORKSPACE_LINKS } from '@/composables/useResumeWorkspace'
import WorkspaceSidebar from '@components/resume/WorkspaceSidebar.vue'
import EditorPane from '@components/resume/EditorPane.vue'
import PreviewPane from '@components/resume/PreviewPane.vue'
import SectionSortDialog from '@components/resume/SectionSortDialog.vue'
import ExportCheckDialog from '@components/common/ExportCheckDialog.vue'
import ExportDiagnosisDialog from '@components/common/ExportDiagnosisDialog.vue'

const resumeStore = useResumeStore()
const route = useRoute()

const {
  isMobile,
  mobileActiveTab,
  activeModule,
  previewScale,
  expandedSections,
  resumeSuggestions,
  completedModuleCount,
  currentModule,
  getModuleStatus,
  toggleSection,
  handleModuleChange,
  handleWorkspaceLink,
  handleSuggestion,
  updateResumeSuggestions,
  zoomIn,
  zoomOut
} = useResumeWorkspace()

const showSectionSort = ref(false)

const handlePreflightNavigate = (section) => {
  if (section === 'preview') {
    document.getElementById('resume-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  handleModuleChange(section)
}

const {
  isExporting,
  isExportingWord,
  preflightVisible,
  preflightIssues,
  preflightTarget,
  diagnosisVisible,
  diagnosis,
  exportPDF: handleExportPDF,
  exportWord: handleExportWord,
  confirmPreflightExport,
  handlePreflightIssue,
  closeDiagnosis
} = useResumeExport(resumeStore, { onNavigate: handlePreflightNavigate })

const handleSectionOrderChanged = () => {
  ElMessage.success('章节排序已更新')
}

watch(
  () => route.query.module,
  (moduleId) => {
    if (moduleId && RESUME_MODULES.some(module => module.id === moduleId)) {
      handleModuleChange(moduleId)
    }
  },
  { immediate: true }
)

const handleShortcutExport = () => {
  handleExportPDF()
}

onMounted(() => {
  window.addEventListener('resume:export-pdf', handleShortcutExport)
})

onUnmounted(() => {
  window.removeEventListener('resume:export-pdf', handleShortcutExport)
})
</script>

<style scoped>
.home-view {
  height: calc(100vh - 60px);
  width: 100%;
  background: #f4f6f8;
}

.resume-builder-container {
  display: grid;
  grid-template-columns: 276px minmax(360px, 4fr) minmax(520px, 6fr);
  height: calc(100vh - 60px);
  width: 100%;
  background: #f4f6f8;
  overflow: hidden;
}

@media (max-width: 1400px) {
  .resume-builder-container {
    grid-template-columns: 248px minmax(340px, 4fr) minmax(500px, 6fr);
  }
}

@media (max-width: 1200px) {
  .resume-builder-container {
    grid-template-columns: 220px minmax(320px, 4fr) minmax(480px, 6fr);
  }
}

@media (max-width: 768px) {
  .resume-builder-container {
    display: block;
    height: calc(100vh - 60px - 60px);
    overflow-y: auto;
  }

  .mobile-tab-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: #ffffff;
    display: flex;
    justify-content: space-around;
    align-items: center;
    border-top: 1px solid #e4e7ed;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
    z-index: 1000;
  }

  .tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: #909399;
    cursor: pointer;
    transition: all 0.3s ease;
    flex: 1;
    padding: 8px 0;
  }

  .tab-item.active {
    color: #409eff;
  }

  .tab-item .el-icon {
    font-size: 20px;
  }

  .tab-item span {
    font-size: 11px;
    font-weight: 500;
  }
}
</style>
