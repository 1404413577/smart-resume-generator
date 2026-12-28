<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useResumeStore } from '@stores/resume'
import { useStyleStore } from '@stores/style'
import { printResume } from '@/services/exportService'
import { diagnoseExportError } from '@/domain/exportPreflight'
import { ElMessageBox } from 'element-plus'
import AppLayout from '@components/layout/AppLayout.vue'
import DisclaimerModal from '@components/common/DisclaimerModal.vue'

const resumeStore = useResumeStore()
const styleStore = useStyleStore()
const router = useRouter()

// 处理键盘快捷键
const handleKeyboardShortcut = (event) => {
  // Ctrl+P 或 Cmd+P 打印简历
  if ((event.ctrlKey || event.metaKey) && event.key === 'p') {
    event.preventDefault()
    if (router.currentRoute.value.name === 'Home') {
      window.dispatchEvent(new CustomEvent('resume:export-pdf'))
      return
    }
    const name = resumeStore.resumeData.personalInfo.name || '简历'
    printResume('resume-preview', {
      title: `${name}.pdf`,
      removeAfterPrint: true,
      addPrintStyles: true
    }).catch(error => {
      console.error('打印失败:', error)
      const diagnosis = diagnoseExportError(error, {
        type: 'pdf',
        resumeData: resumeStore.resumeData
      })
      ElMessageBox.alert(
        `${diagnosis.message}\n\n${diagnosis.suggestions.join('\n')}`,
        diagnosis.title,
        { confirmButtonText: '知道了' }
      )
    })
  }
}

// 初始化
onMounted(() => {
  // 初始化简历与样式 store
  resumeStore.init()
  styleStore.init()

  // 移除加载状态
  const loadingElement = document.getElementById('loading')
  if (loadingElement) {
    loadingElement.style.display = 'none'
  }

  // 添加键盘快捷键监听
  window.addEventListener('keydown', handleKeyboardShortcut)
})

// 清理
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboardShortcut)
})
</script>

<template>
  <div id="app">
    <!-- 应用布局 -->
    <AppLayout />
    
    <!-- 免责协议弹窗 -->
    <DisclaimerModal />
  </div>
</template>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
