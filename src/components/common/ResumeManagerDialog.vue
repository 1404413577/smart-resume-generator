<template>
  <el-dialog
    :model-value="modelValue"
    title="我的简历"
    width="620px"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="resume-manager">
      <div class="manager-toolbar">
        <el-button type="primary" size="small" :icon="Plus" @click="handleCreate">
          新建简历
        </el-button>
        <el-button size="small" :icon="Clock" @click="$emit('open-versions')">
          版本历史
        </el-button>
      </div>

      <div v-if="resumeStore.resumeList.length === 0" class="manager-empty">
        还没有保存的简历，开始编辑后会自动保存到浏览器本地。
      </div>

      <div v-else class="resume-list">
        <div
          v-for="resume in resumeStore.resumeList"
          :key="resume.id"
          class="resume-item"
          :class="{ active: resume.id === resumeStore.currentResumeId }"
          @click="handleSwitch(resume.id)"
        >
          <div class="resume-info">
            <div class="resume-name">
              {{ resume.name || '未命名简历' }}
              <el-tag v-if="resume.id === resumeStore.currentResumeId" size="small" type="success">
                当前
              </el-tag>
            </div>
            <div class="resume-meta">最近编辑：{{ formatTime(resume.updatedAt) }}</div>
          </div>
          <div class="resume-actions" @click.stop>
            <el-button size="small" text :icon="Edit" @click="handleRename(resume)">重命名</el-button>
            <el-button size="small" text :icon="CopyDocument" @click="handleDuplicate(resume.id)">复制</el-button>
            <el-button size="small" text type="danger" :icon="Delete" @click="handleDelete(resume)">删除</el-button>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Clock, Edit, CopyDocument, Delete } from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'

const props = defineProps({
  modelValue: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'open-versions'])
const resumeStore = useResumeStore()

const formatTime = (timestamp) => {
  if (!timestamp) return '刚刚'
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return '刚刚'
  const now = new Date()
  const sameDay = date.toDateString() === now.toDateString()
  const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  if (sameDay) return `今天 ${time}`
  return `${date.toLocaleDateString('zh-CN')} ${time}`
}

const handleCreate = async () => {
  try {
    await resumeStore.createNewResume()
    ElMessage.success('已新建简历')
    emit('update:modelValue', false)
  } catch (error) {
    console.error('新建简历失败:', error)
    ElMessage.error('新建简历失败，请重试')
  }
}

const handleSwitch = async (id) => {
  if (id === resumeStore.currentResumeId) {
    emit('update:modelValue', false)
    return
  }
  try {
    const ok = await resumeStore.switchResume(id)
    if (ok) {
      ElMessage.success('已切换简历')
      emit('update:modelValue', false)
    } else {
      ElMessage.error('切换简历失败')
    }
  } catch (error) {
    console.error('切换简历失败:', error)
    ElMessage.error('切换简历失败，请重试')
  }
}

const handleRename = async (resume) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入新的简历名称', '重命名简历', {
      inputValue: resume.name || '',
      confirmButtonText: '保存',
      cancelButtonText: '取消',
      inputValidator: (value) => String(value || '').trim() ? true : '名称不能为空'
    })
    const ok = await resumeStore.renameResume(resume.id, value)
    if (ok) {
      ElMessage.success('已重命名')
    } else {
      ElMessage.error('重命名失败')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      console.error('重命名失败:', error)
      ElMessage.error('重命名失败，请重试')
    }
  }
}

const handleDuplicate = async (id) => {
  try {
    const newId = await resumeStore.duplicateResume(id)
    if (newId) {
      ElMessage.success('已复制简历')
      emit('update:modelValue', false)
    } else {
      ElMessage.error('复制简历失败')
    }
  } catch (error) {
    console.error('复制简历失败:', error)
    ElMessage.error('复制简历失败，请重试')
  }
}

const handleDelete = async (resume) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除「${resume.name || '未命名简历'}」吗？该简历的历史版本也会一并删除。`,
      '删除简历',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const ok = await resumeStore.deleteResume(resume.id)
    if (ok) {
      ElMessage.success('已删除简历')
    } else {
      ElMessage.error('删除简历失败')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      console.error('删除简历失败:', error)
      ElMessage.error('删除简历失败，请重试')
    }
  }
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      resumeStore.refreshResumeList()
    }
  }
)
</script>

<style scoped>
.resume-manager {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.manager-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.manager-empty {
  padding: 28px 16px;
  text-align: center;
  color: #909399;
  font-size: 13px;
  background: #f8f9fb;
  border-radius: 8px;
}

.resume-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 420px;
  overflow-y: auto;
}

.resume-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.resume-item:hover {
  border-color: #409eff;
  background: #f4f9ff;
}

.resume-item.active {
  border-color: #409eff;
  background: #ecf5ff;
}

.resume-info {
  min-width: 0;
  flex: 1;
}

.resume-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resume-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.resume-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .resume-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .resume-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
