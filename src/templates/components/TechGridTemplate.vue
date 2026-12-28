<template>
  <BaseResumeTemplate
    :resume-data="resumeData"
    :template-id="templateId"
    :render-mode="renderMode"
    template-class="template-tech-grid"
  />
</template>

<script setup>
import BaseResumeTemplate from './BaseResumeTemplate.vue'

defineProps({
  resumeData: { type: Object, required: true },
  templateId: { type: String, default: 'tech-grid' },
  renderMode: { type: String, default: 'preview' }
})
</script>

<style scoped>
:deep(.template-page) {
  gap: calc(var(--tpl-section-gap) * 0.95);
  background:
    linear-gradient(90deg, rgba(15, 23, 42, 0.035) 1px, transparent 1px) 0 0 / 18px 18px,
    linear-gradient(rgba(15, 23, 42, 0.035) 1px, transparent 1px) 0 0 / 18px 18px;
}

:deep(.personal-layout) {
  padding: 20px 22px;
  border: 1px solid var(--tpl-primary);
  border-left: 6px solid var(--tpl-accent);
  background: #0f172a;
  color: #fff;
}

:deep(.person-name),
:deep(.target-position),
:deep(.contact-list) {
  color: #fff;
}

:deep(.person-name) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: calc(var(--tpl-title-size) + 14px);
  font-weight: 700;
  letter-spacing: -0.02em;
}

:deep(.target-position) {
  margin-top: 6px;
  color: #7dd3fc;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
  font-weight: 600;
}

:deep(.contact-list) {
  gap: 4px 12px;
  margin-top: 10px;
  color: #cbd5e1;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.82em;
}

:deep(.avatar-image) {
  border-radius: 4px;
  border: 2px solid #7dd3fc;
  background: #fff;
}

:deep(.resume-section:not(.section-personalInfo)) {
  padding: 0 0 10px;
  border-bottom: 1px dashed var(--tpl-border);
}

:deep(.section-title) {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding-bottom: 0;
  border-bottom: none;
  color: var(--tpl-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: calc(var(--tpl-title-size) - 2px);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

:deep(.section-title::before) {
  content: '//';
  width: auto;
  height: auto;
  background: transparent;
  color: var(--tpl-accent);
  font-weight: 700;
}

:deep(.item-title) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 1em;
}

:deep(.item-subtitle),
:deep(.item-meta) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.82em;
}

:deep(.skill-list),
:deep(.tag-list) {
  gap: 6px;
}

:deep(.skill-chip),
:deep(.tag-list span) {
  padding: 3px 7px;
  border: 1px solid var(--tpl-border);
  border-radius: 2px;
  background: #f8fafc;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.84em;
}

:deep(.bullet-list) {
  padding-left: 16px;
}

:deep(.bullet-list li::marker) {
  color: var(--tpl-accent);
}
</style>
