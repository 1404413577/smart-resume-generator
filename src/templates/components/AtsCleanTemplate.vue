<template>
  <BaseResumeTemplate
    :resume-data="resumeData"
    :template-id="templateId"
    :render-mode="renderMode"
    template-class="template-ats-clean"
  />
</template>

<script setup>
import BaseResumeTemplate from './BaseResumeTemplate.vue'

defineProps({
  resumeData: { type: Object, required: true },
  templateId: { type: String, default: 'ats-clean' },
  renderMode: { type: String, default: 'preview' }
})
</script>

<style scoped>
:deep(.template-page) {
  gap: calc(var(--tpl-section-gap) * 0.72);
  padding: var(--tpl-padding);
}

:deep(.personal-layout) {
  grid-template-columns: 1fr;
  gap: 8px;
  align-items: start;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--tpl-text);
}

:deep(.avatar-image) {
  width: 64px;
  height: 64px;
  border-radius: 2px;
  border: 1px solid var(--tpl-border);
}

:deep(.person-name) {
  color: var(--tpl-text);
  font-size: calc(var(--tpl-title-size) + 8px);
  font-weight: 750;
}

:deep(.target-position) {
  margin-top: 4px;
  color: var(--tpl-text);
  font-weight: 600;
}

:deep(.contact-list) {
  gap: 3px 10px;
  margin-top: 8px;
  color: var(--tpl-text);
  font-size: 0.88em;
}

:deep(.section-title) {
  margin-bottom: 5px;
  padding-bottom: 3px;
  color: var(--tpl-text);
  font-size: calc(var(--tpl-title-size) - 1px);
  border-bottom: 1px solid var(--tpl-text);
}

:deep(.section-title::before) {
  display: none;
}

:deep(.item-list) {
  gap: 7px;
}

:deep(.item-title) {
  font-size: 1em;
}

:deep(.item-subtitle),
:deep(.item-meta),
:deep(.skill-chip small) {
  color: var(--tpl-text);
}

:deep(.skill-list),
:deep(.tag-list) {
  gap: 4px 8px;
}

:deep(.skill-chip),
:deep(.tag-list span) {
  padding: 0;
  border: 0;
  background: transparent;
}

:deep(.skill-chip::after),
:deep(.tag-list span::after) {
  content: ';';
}

:deep(.skill-chip:last-child::after),
:deep(.tag-list span:last-child::after) {
  content: '';
}
</style>
