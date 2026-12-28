<template>
  <el-dialog
    :model-value="modelValue"
    title="导出前检查"
    width="560px"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="export-check">
      <p class="check-summary">
        发现 {{ issues.length }} 项可以优化的地方，仍可继续导出 {{ targetLabel }}。
      </p>
      <div class="issue-list">
        <button
          v-for="issue in issues"
          :key="issue.id"
          type="button"
          class="issue-item"
          :class="issue.severity"
          @click="$emit('issue-click', issue)"
        >
          <el-tag :type="issue.severity === 'error' ? 'danger' : 'warning'" size="small">
            {{ issue.severity === 'error' ? '必须检查' : '建议优化' }}
          </el-tag>
          <span class="issue-body">
            <span class="issue-title">{{ issue.title }}</span>
            <span class="issue-message">{{ issue.message }}</span>
          </span>
          <span class="issue-section">{{ getSectionLabel(issue.section) }} →</span>
        </button>
      </div>
    </div>
    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">返回修改</el-button>
      <el-button type="primary" :loading="exporting" @click="$emit('confirm')">
        仍然导出 {{ targetLabel }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { getSectionLabel } from '@/domain/exportPreflight'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  issues: { type: Array, default: () => [] },
  target: { type: String, default: 'pdf' },
  exporting: { type: Boolean, default: false }
})

defineEmits(['update:modelValue', 'confirm', 'issue-click'])

const targetLabel = computed(() => props.target === 'word' ? 'Word' : 'PDF')
</script>

<style scoped>
.export-check {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.check-summary {
  margin: 0;
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
}

.issue-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 360px;
  overflow-y: auto;
}

.issue-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #ffffff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.issue-item:hover {
  border-color: #409eff;
  background: #f4f9ff;
}

.issue-item.error {
  border-color: #fbc4c4;
  background: #fef0f0;
}

.issue-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.issue-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.issue-message {
  font-size: 12px;
  line-height: 1.5;
  color: #606266;
}

.issue-section {
  flex-shrink: 0;
  font-size: 12px;
  color: #409eff;
  white-space: nowrap;
}
</style>
