<template>
  <aside class="left-sidebar">
    <div class="workspace-header">
      <div class="workspace-label">本地工作区</div>
      <div class="workspace-title">简历编辑器</div>
      <div class="workspace-meta">
        <span>{{ completedCount }}/{{ modules.length }} 项已填写</span>
        <span>浏览器本地保存</span>
      </div>
    </div>

    <div class="sidebar-section content-section">
      <div class="section-header" @click="$emit('toggle-section', 'content')">
        <el-icon><Document /></el-icon>
        <span>简历内容</span>
        <el-icon class="expand-icon" :class="{ expanded: expandedSections.content }">
          <ArrowRight />
        </el-icon>
      </div>
      <div v-show="expandedSections.content" class="section-content">
        <div
          v-for="module in modules"
          :key="module.id"
          class="module-item"
          :class="{ active: activeModule === module.id }"
          @click="$emit('select-module', module.id)"
        >
          <el-icon><component :is="module.icon" /></el-icon>
          <div class="module-info">
            <div class="module-name">{{ module.name }}</div>
            <div class="module-status">{{ getModuleStatus(module.id) }}</div>
          </div>
          <el-icon class="module-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div class="sidebar-section workspace-section">
      <div class="section-label">工作流</div>
      <div class="section-content">
        <div
          v-for="link in workspaceLinks"
          :key="link.path"
          class="module-item workspace-link"
          @click="$emit('open-link', link.path)"
        >
          <el-icon><component :is="link.icon" /></el-icon>
          <div class="module-info">
            <div class="module-name">{{ link.name }}</div>
            <div class="module-status">{{ link.description }}</div>
          </div>
          <el-icon class="module-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div v-if="suggestions.length > 0" class="sidebar-section suggestions-section">
      <div class="section-label">填写建议</div>
      <div class="section-content">
        <div
          v-for="rec in suggestions"
          :key="rec.id"
          class="recommendation-item"
          @click="$emit('select-suggestion', rec)"
        >
          <el-icon class="rec-icon"><component :is="rec.icon" /></el-icon>
          <div class="rec-content">
            <div class="rec-title">{{ rec.title }}</div>
            <div class="rec-desc">{{ rec.description }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="sidebar-footnote">
      <span>当前未启用云同步</span>
      <span>请定期导出备份</span>
    </div>
  </aside>
</template>

<script setup>
import { Document, ArrowRight } from '@element-plus/icons-vue'

defineProps({
  modules: { type: Array, required: true },
  workspaceLinks: { type: Array, required: true },
  activeModule: { type: String, required: true },
  completedCount: { type: Number, default: 0 },
  suggestions: { type: Array, default: () => [] },
  expandedSections: { type: Object, default: () => ({}) },
  getModuleStatus: { type: Function, required: true }
})

defineEmits(['select-module', 'open-link', 'select-suggestion', 'toggle-section'])
</script>

<style scoped>
.left-sidebar {
  width: 100%;
  min-width: 0;
  max-width: 276px;
  background: #fbfcfd;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.sidebar-section {
  border-bottom: 1px solid #f0f2f5;
}

.workspace-header {
  padding: 18px 18px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #ffffff;
}

.workspace-label,
.section-label {
  font-size: 11px;
  line-height: 1;
  color: #909399;
  font-weight: 600;
}

.workspace-title {
  margin-top: 8px;
  font-size: 17px;
  line-height: 1.3;
  font-weight: 650;
  color: #1f2937;
}

.workspace-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 10px;
  font-size: 12px;
  color: #606266;
}

.content-section {
  background: #ffffff;
}

.section-label {
  padding: 16px 18px 8px;
}

.recommendation-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 0;
  border-radius: 6px;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease;
}

.recommendation-item:hover {
  color: #409eff;
}

.rec-icon {
  margin-top: 2px;
  color: #909399;
  flex-shrink: 0;
  font-size: 14px;
}

.rec-content {
  flex: 1;
  min-width: 0;
}

.rec-title {
  font-size: 12px;
  font-weight: 600;
  color: #303133;
}

.rec-desc {
  margin-top: 3px;
  font-size: 11px;
  color: #666;
  line-height: 1.4;
}

.section-header {
  display: flex;
  align-items: center;
  padding: 16px 18px;
  cursor: pointer;
  transition: background 0.2s ease;
  gap: 12px;
}

.section-header:hover {
  background: #f5f7fa;
}

.section-header span {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.expand-icon {
  transition: transform 0.3s ease;
  color: #909399;
}

.expand-icon.expanded {
  transform: rotate(90deg);
}

.section-content {
  padding: 0 14px 14px;
}

.module-item {
  display: flex;
  align-items: center;
  padding: 10px 10px;
  margin-bottom: 3px;
  border-radius: 6px;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
  gap: 12px;
}

.module-item:hover {
  background: #f5f7fa;
}

.module-item.active {
  background: #ecf5ff;
  box-shadow: inset 3px 0 0 #409eff;
}

.workspace-section {
  background: #fbfcfd;
}

.workspace-link {
  border: 1px solid #e4e7ed;
  background: #ffffff;
}

.workspace-link:hover {
  border-color: #409eff;
  box-shadow: none;
}

.module-item .el-icon {
  color: #606266;
  font-size: 16px;
}

.module-item.active .el-icon {
  color: #409eff;
}

.module-info {
  flex: 1;
}

.module-name {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 2px;
}

.module-item.active .module-name {
  color: #409eff;
}

.module-status {
  font-size: 11px;
  color: #909399;
}

.module-arrow {
  color: #c0c4cc;
  font-size: 12px;
}

.suggestions-section {
  background: #ffffff;
}

.sidebar-footnote {
  margin-top: auto;
  padding: 14px 18px 18px;
  border-top: 1px solid #e4e7ed;
  color: #909399;
  font-size: 11px;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
}

@media (max-width: 768px) {
  .left-sidebar {
    width: 100% !important;
    min-width: 100% !important;
    max-width: 100% !important;
    height: 100% !important;
    border-right: none;
    overflow-y: auto;
  }
}
</style>
