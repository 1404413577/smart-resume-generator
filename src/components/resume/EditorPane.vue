<template>
  <main class="main-editor">
    <div class="editor-header">
      <div class="editor-heading">
        <div class="editor-title-row">
          <el-icon><component :is="currentModule.icon" /></el-icon>
          <h2 class="editor-title">{{ currentModule.name }}</h2>
        </div>
        <p class="editor-description">{{ currentModule.description }}</p>
      </div>
      <div class="editor-state">
        <span class="state-dot"></span>
        <span>{{ status }}</span>
      </div>
    </div>
    <div class="editor-content">
      <component
        :is="currentEditor"
        :key="activeModule"
        @data-updated="$emit('data-updated')"
      />
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import PersonalInfoEditor from './editors/PersonalInfoEditor.vue'
import SummaryEditor from './editors/SummaryEditor.vue'
import WorkExperienceEditor from './editors/WorkExperienceEditor.vue'
import EducationEditor from './editors/EducationEditor.vue'
import SkillsEditor from './editors/SkillsEditor.vue'
import ProjectsEditor from './editors/ProjectsEditor.vue'
import CertificationsEditor from './editors/CertificationsEditor.vue'

const props = defineProps({
  activeModule: { type: String, required: true },
  currentModule: { type: Object, required: true },
  status: { type: String, default: '未填写' }
})

defineEmits(['data-updated'])


const editorComponents = {
  personalInfo: PersonalInfoEditor,
  summary: SummaryEditor,
  workExperience: WorkExperienceEditor,
  education: EducationEditor,
  skills: SkillsEditor,
  projects: ProjectsEditor,
  certifications: CertificationsEditor
}

const currentEditor = computed(() => {
  return editorComponents[props.activeModule] || PersonalInfoEditor
})
</script>

<style scoped>
.main-editor {
  min-width: 0;
  background: #ffffff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

.editor-header {
  padding: 18px 24px;
  border-bottom: 1px solid #e4e7ed;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.editor-heading {
  min-width: 0;
}

.editor-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.editor-title {
  font-size: 18px;
  font-weight: 650;
  color: #303133;
  margin: 0;
}

.editor-description {
  margin: 6px 0 0;
  color: #606266;
  font-size: 13px;
}

.editor-state {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border: 1px solid #e4e7ed;
  border-radius: 999px;
  color: #606266;
  font-size: 12px;
  white-space: nowrap;
}

.state-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #67c23a;
}

.editor-content {
  flex: 1;
  padding: 24px 28px;
  overflow-y: auto;
}

@media (max-width: 1200px) {
  .editor-content {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .main-editor {
    width: 100% !important;
    min-width: 100% !important;
    max-width: 100% !important;
    height: 100% !important;
    border-right: none;
    overflow-y: auto;
  }

  .editor-header {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
