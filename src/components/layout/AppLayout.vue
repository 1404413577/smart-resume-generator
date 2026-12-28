<template>
  <div class="app-layout">
    <!-- 简化的头部导航 -->
    <header class="app-header">
      <div class="header-content">
        <router-link to="/" class="logo">
          <el-icon><Document /></el-icon>
          <span>智能简历生成器</span>
        </router-link>

        <!-- 桌面端导航 -->
        <nav class="main-nav">
          <router-link 
            v-for="link in navLinks" 
            :key="link.path" 
            :to="link.path" 
            class="nav-link"
          >
            {{ link.label }}
          </router-link>
        </nav>

        <div class="header-resume-actions">
          <el-button
            size="small"
            :icon="Files"
            class="resume-manager-btn"
            @click="showResumeManager = true"
          >
            {{ resumeStore.currentResumeTitle }}
          </el-button>
          <el-button
            size="small"
            :icon="Clock"
            class="version-history-btn"
            @click="showVersionHistory = true"
          >
            版本
          </el-button>
        </div>

        <!-- 移动端菜单按钮 -->
        <div class="mobile-menu-btn" @click="isDrawerVisible = true">
          <el-icon><Menu /></el-icon>
        </div>
      </div>
    </header>

    <!-- 移动端抽屉导航 -->
    <el-drawer
      v-model="isDrawerVisible"
      title="菜单"
      direction="ltr"
      size="280px"
      :with-header="true"
      custom-class="mobile-drawer"
    >
      <div class="drawer-nav">
        <router-link 
          v-for="link in navLinks" 
          :key="link.path" 
          :to="link.path" 
          class="drawer-link"
          @click="isDrawerVisible = false"
        >
          {{ link.label }}
        </router-link>
        <button type="button" class="drawer-link drawer-action" @click="openResumeManagerFromDrawer">
          <el-icon><Files /></el-icon>
          我的简历
        </button>
        <button type="button" class="drawer-link drawer-action" @click="openVersionHistoryFromDrawer">
          <el-icon><Clock /></el-icon>
          版本历史
        </button>
      </div>
    </el-drawer>

    <ResumeManagerDialog
      v-model="showResumeManager"
      @open-versions="handleOpenVersions"
    />
    <VersionHistoryDialog v-model="showVersionHistory" />

    <!-- 页面内容 -->
    <main class="main-content">
      <router-view v-slot="{ Component, route }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Document, Menu, Files, Clock } from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'
import ResumeManagerDialog from '@components/common/ResumeManagerDialog.vue'
import VersionHistoryDialog from '@components/common/VersionHistoryDialog.vue'

const resumeStore = useResumeStore()
const isDrawerVisible = ref(false)
const showResumeManager = ref(false)
const showVersionHistory = ref(false)

const navLinks = [
  { path: '/', label: '编辑器' },
  { path: '/jd-match', label: 'JD匹配' },
  { path: '/templates', label: '模板中心' },
  { path: '/settings', label: '设置' },
  { path: '/about', label: '关于' }
]

const openResumeManagerFromDrawer = () => {
  isDrawerVisible.value = false
  showResumeManager.value = true
}

const openVersionHistoryFromDrawer = () => {
  isDrawerVisible.value = false
  showVersionHistory.value = true
}

const handleOpenVersions = () => {
  showResumeManager.value = false
  showVersionHistory.value = true
}
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.app-header {
  height: 60px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.logo:hover {
  color: #409eff;
}

.main-nav {
  display: flex;
  gap: 24px;
}

.header-resume-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  margin-right: 16px;
}

.resume-manager-btn {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-action {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
}

.nav-link {
  text-decoration: none;
  color: #606266;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.nav-link.router-link-active {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.main-content {
  flex: 1;
  overflow: hidden; /* 防止与内层三列产生双滚动冲突 */
  background: #f5f7fa;
}

/* 页面切换动画 */
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }

  .main-nav {
    display: none;
  }

  .header-resume-actions {
    display: none;
  }

  .logo {
    font-size: 16px;
  }

  .mobile-menu-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 6px;
    background: #f5f7fa;
    cursor: pointer;
    font-size: 20px;
    color: #606266;
  }

  .drawer-nav {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 0;
  }

  .drawer-link {
    text-decoration: none;
    color: #303133;
    font-size: 16px;
    font-weight: 500;
    padding: 12px 16px;
    border-radius: 8px;
    transition: all 0.3s ease;
  }

  .drawer-link:hover,
  .drawer-link.router-link-active {
    color: #409eff;
    background: rgba(64, 158, 255, 0.1);
  }
}

@media (min-width: 769px) {
  .mobile-menu-btn {
    display: none;
  }
}
</style>
