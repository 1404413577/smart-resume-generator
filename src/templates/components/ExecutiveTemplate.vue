<template>
  <BaseResumeTemplate
    :resume-data="resumeData"
    :template-id="templateId"
    :render-mode="renderMode"
    template-class="template-executive"
  />
</template>

<script setup>
import BaseResumeTemplate from './BaseResumeTemplate.vue'

defineProps({
  resumeData: { type: Object, required: true },
  templateId: { type: String, default: 'executive' },
  renderMode: { type: String, default: 'preview' }
})
</script>

<style scoped>
:deep(.template-page) {
  gap: calc(var(--tpl-section-gap) * 1.05);
}

:deep(.personal-layout) {
  padding: 22px;
  border-bottom: none;
  background: var(--tpl-primary);
}

:deep(.person-name),
:deep(.target-position),
:deep(.contact-list) {
  color: #fff;
}

:deep(.section-title) {
  padding-bottom: 6px;
  border-bottom: 2px solid var(--tpl-accent);
}

:deep(.section-title::before) {
  display: none;
}
</style>
