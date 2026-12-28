<template>
  <el-dialog
    :model-value="modelValue"
    :title="diagnosis?.title || '导出失败'"
    width="520px"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="diagnosis">
      <p class="diagnosis-message">{{ diagnosis?.message }}</p>
      <div v-if="diagnosis?.suggestions?.length" class="diagnosis-suggestions">
        <div class="suggestions-title">可以尝试：</div>
        <ul>
          <li v-for="(item, index) in diagnosis.suggestions" :key="index">{{ item }}</li>
        </ul>
      </div>
      <details v-if="diagnosis?.detail" class="diagnosis-detail">
        <summary>技术详情</summary>
        <pre>{{ diagnosis.detail }}</pre>
      </details>
    </div>
    <template #footer>
      <el-button type="primary" @click="$emit('update:modelValue', false)">知道了</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  diagnosis: { type: Object, default: null }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.diagnosis {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.diagnosis-message {
  margin: 0;
  color: #303133;
  font-size: 14px;
  line-height: 1.6;
}

.suggestions-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.diagnosis-suggestions ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  font-size: 13px;
  line-height: 1.8;
}

.diagnosis-detail {
  font-size: 12px;
  color: #909399;
}

.diagnosis-detail summary {
  cursor: pointer;
}

.diagnosis-detail pre {
  margin: 8px 0 0;
  padding: 10px;
  border-radius: 6px;
  background: #f5f7fa;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
</style>
