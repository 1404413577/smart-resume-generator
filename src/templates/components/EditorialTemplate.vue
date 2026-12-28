<template>
  <BaseResumeTemplate
    :resume-data="resumeData"
    :template-id="templateId"
    :render-mode="renderMode"
    template-class="template-editorial"
  />
</template>

<script setup>
import BaseResumeTemplate from './BaseResumeTemplate.vue'

defineProps({
  resumeData: { type: Object, required: true },
  templateId: { type: String, default: 'editorial' },
  renderMode: { type: String, default: 'preview' }
})
</script>

<style scoped>
:deep(.template-page) {
  gap: calc(var(--tpl-section-gap) * 1.2);
  counter-reset: editorial-section;
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'Source Han Serif CN', Georgia, serif;
}

:deep(.personal-layout) {
  align-items: end;
  padding-bottom: 18px;
  border-bottom: 3px double var(--tpl-primary);
}

:deep(.person-name) {
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'Source Han Serif CN', Georgia, serif;
  font-size: calc(var(--tpl-title-size) + 18px);
  font-weight: 700;
  letter-spacing: 0.04em;
}

:deep(.target-position) {
  margin-top: 8px;
  font-family: 'Noto Sans SC', 'Source Han Sans SC', system-ui, sans-serif;
  font-size: 0.82em;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

:deep(.contact-list) {
  gap: 4px 12px;
  margin-top: 10px;
  font-family: 'Noto Sans SC', 'Source Han Sans SC', system-ui, sans-serif;
  font-size: 0.84em;
}

:deep(.avatar-image) {
  border-radius: 2px;
  border: 1px solid var(--tpl-primary);
  padding: 3px;
  background: #fff;
}

:deep(.resume-section:not(.section-personalInfo)) {
  counter-increment: editorial-section;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--tpl-border);
}

:deep(.section-title) {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
  padding-bottom: 0;
  border-bottom: none;
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'Source Han Serif CN', Georgia, serif;
  font-size: calc(var(--tpl-title-size) + 2px);
  font-weight: 700;
  letter-spacing: 0.02em;
}

:deep(.section-title::before) {
  content: counter(editorial-section, decimal-leading-zero);
  width: auto;
  height: auto;
  background: transparent;
  color: var(--tpl-accent);
  font-family: 'Noto Sans SC', 'Source Han Sans SC', system-ui, sans-serif;
  font-size: 0.62em;
  font-weight: 700;
  letter-spacing: 0.08em;
}

:deep(.summary-text) {
  font-size: 1.02em;
  line-height: 1.75;
}

:deep(.item-title) {
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'Source Han Serif CN', Georgia, serif;
  font-size: 1.08em;
}

:deep(.item-subtitle),
:deep(.item-meta) {
  font-family: 'Noto Sans SC', 'Source Han Sans SC', system-ui, sans-serif;
  font-size: 0.84em;
  letter-spacing: 0.02em;
}

:deep(.skill-list),
:deep(.tag-list) {
  gap: 4px 10px;
}

:deep(.skill-chip),
:deep(.tag-list span) {
  padding: 0;
  border: none;
  background: transparent;
  font-family: 'Noto Sans SC', 'Source Han Sans SC', system-ui, sans-serif;
  font-size: 0.9em;
}

:deep(.skill-chip::after),
:deep(.tag-list span::after) {
  content: '·';
  margin-left: 10px;
  color: var(--tpl-accent);
}

:deep(.skill-chip:last-child::after),
:deep(.tag-list span:last-child::after) {
  content: '';
}

:deep(.bullet-list) {
  padding-left: 16px;
}

:deep(.bullet-list li::marker) {
  color: var(--tpl-accent);
}
</style>
