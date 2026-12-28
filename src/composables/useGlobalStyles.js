/**
 * 打印样式管理 Composable
 * 简历模板的视觉变量由 BaseResumeTemplate 通过 --tpl-* 自行计算，
 * 这里只负责注入随全局设置变化的打印样式。
 */

import { watch, onMounted, onUnmounted } from 'vue'
import { useResumeStore } from '@stores/resume'
import { generatePrintStyles } from '@utils/styles/styleUtils'

export function useGlobalStyles() {
  const resumeStore = useResumeStore()
  let styleElement = null

  const updatePrintStyles = () => {
    if (styleElement) {
      document.head.removeChild(styleElement)
    }

    styleElement = document.createElement('style')
    styleElement.id = 'resume-print-styles'
    styleElement.textContent = generatePrintStyles(resumeStore.globalSettings)
    document.head.appendChild(styleElement)
  }

  const cleanup = () => {
    if (styleElement) {
      document.head.removeChild(styleElement)
      styleElement = null
    }
  }

  const stopWatcher = watch(
    () => resumeStore.globalSettings,
    updatePrintStyles,
    { deep: true, immediate: true }
  )

  onMounted(updatePrintStyles)

  onUnmounted(() => {
    cleanup()
    stopWatcher()
  })

  return {
    updatePrintStyles,
    cleanup,
    stopWatcher
  }
}
