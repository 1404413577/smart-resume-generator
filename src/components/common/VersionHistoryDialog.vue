<template>
  <el-dialog
    :model-value="modelValue"
    title="版本历史"
    width="620px"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="version-history">
      <div class="version-toolbar">
        <div class="version-current">
          当前简历：<strong>{{ resumeStore.currentResumeTitle }}</strong>
        </div>
        <el-button
          type="primary"
          size="small"
          :icon="Plus"
          :loading="saving"
          @click="handleSave"
        >
          保存当前版本
        </el-button>
      </div>

      <div v-if="resumeStore.isLoadingVersions" class="version-empty">加载中...</div>
      <div v-else-if="resumeStore.versionList.length === 0" class="version-empty">
        还没有历史版本。编辑时会自动保存快照，也可以点击上方按钮手动保存。
      </div>
      <div v-else class="version-list">
        <div v-for="version in resumeStore.versionList" :key="version.id" class="version-item">
          <div class="version-info">
            <div class="version-title">
              {{ version.label || '自动保存' }}
              <el-tag size="small">{{ formatTime(version.createdAt) }}</el-tag>
            </div>
            <div class="version-meta">
              {{ version.name || '未命名简历' }} · {{ version.data?.personalInfo?.name || '未填写姓名' }}
            </div>
          </div>
          <div class="version-actions">
            <el-button size="small" :icon="RefreshLeft" @click="handleRestore(version)">恢复</el-button>
            <el-button size="small" text type="danger" :icon="Delete" @click="handleDelete(version)">删除</el-button>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, RefreshLeft, Delete } from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'

const props = defineProps({
  modelValue: { type: Boolean, default: false }
})

defineEmits(['update:modelValue'])
const resumeStore = useResumeStore()
const saving = ref(false)

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.toLocaleDateString('zh-CN')} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
}

const handleSave = async () => {
  saving.value = true
  try {
    const ok = await resumeStore.createVersionSnapshot('手动保存')
    if (ok) {
      ElMessage.success('已保存当前版本')
    } else {
      ElMessage.error('保存版本失败')
    }
  } finally {
    saving.value = false
  }
}

const handleRestore = async (version) => {
  try {
    await ElMessageBox.confirm(
      `确定要恢复到「${formatTime(version.createdAt)}」的版本吗？当前内容会先自动备份。`,
      '恢复历史版本',
      {
        confirmButtonText: '恢复',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const ok = await resumeStore.restoreVersion(version.id)
    if (ok) {
      ElMessage.success('已恢复历史版本')
    } else {
      ElMessage.error('恢复版本失败')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      console.error('恢复版本失败:', error)
      ElMessage.error('恢复版本失败，请重试')
    }
  }
}

const handleDelete = async (version) => {
  try {
    await ElMessageBox.confirm('确定要删除这个历史版本吗？', '删除历史版本', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const ok = await resumeStore.deleteVersion(version.id)
    if (ok) {
      ElMessage.success('已删除历史版本')
    } else {
      ElMessage.error('删除历史版本失败')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      console.error('删除历史版本失败:', error)
      ElMessage.error('删除历史版本失败，请重试')
    }
  }
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      resumeStore.loadVersions()
    }
  }
)
</script>

<style scoped>
.version-history {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.version-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.version-current {
  font-size: 13px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.version-empty {
  padding: 28px 16px;
  text-align: center;
  color: #909399;
  font-size: 13px;
  background: #f8f9fb;
  border-radius: 8px;
}

.version-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 420px;
  overflow-y: auto;
}

.version-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.version-info {
  min-width: 0;
  flex: 1;
}

.version-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.version-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.version-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .version-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .version-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .version-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
