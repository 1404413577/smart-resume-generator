<template>
  <BaseResumeTemplate
    :resume-data="resumeData"
    :template-id="templateId"
    :render-mode="renderMode"
    template-class="template-compact"
  />
</template>

<script setup>
import BaseResumeTemplate from './BaseResumeTemplate.vue'

defineProps({
  resumeData: { type: Object, required: true },
  templateId: { type: String, default: 'compact' },
  renderMode: { type: String, default: 'preview' }
})
</script>

<style scoped>
:deep(.template-page) {
  gap: calc(var(--tpl-section-gap) * 0.65);
}

:deep(.personal-layout) {
  padding-bottom: 10px;
}

:deep(.resume-section:not(.section-personalInfo)) {
  padding-top: 0;
  padding-bottom: 0;
}

:deep(.section-title) {
  margin-bottom: 5px;
  padding-bottom: 5px;
  border-bottom: 1px solid var(--tpl-border);
}

:deep(.section-title::before) {
  display: none;
}

:deep(.item-list) {
  gap: 7px;
}

:deep(.bullet-list),
:deep(.item-description) {
  margin-top: 4px;
}
</style>
