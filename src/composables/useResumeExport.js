import { ref, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { exportResumePdf, exportResumeWord } from '@/services/exportService'
import { analyzeResumeForExport, diagnoseExportError } from '@/domain/exportPreflight'

export function useResumeExport(resumeStore, options = {}) {
  const { onNavigate } = options
  const isExporting = ref(false)
  const isExportingWord = ref(false)
  const preflightVisible = ref(false)
  const preflightIssues = ref([])
  const preflightTarget = ref('pdf')
  const diagnosisVisible = ref(false)
  const diagnosis = ref(null)
  let pendingTarget = null

  const getPreviewHeight = () => {
    if (typeof document === 'undefined') return 0
    const preview = document.getElementById('resume-preview')
    return preview ? preview.offsetHeight : 0
  }

  const runPreflight = (target) => {
    const result = analyzeResumeForExport(resumeStore.resumeData, {
      previewHeightPx: getPreviewHeight()
    })
    if (result.hasIssues) {
      pendingTarget = target
      preflightTarget.value = target
      preflightIssues.value = result.issues
      preflightVisible.value = true
      return false
    }
    return true
  }

  const showDiagnosis = (error, type) => {
    diagnosis.value = diagnoseExportError(error, {
      type,
      resumeData: resumeStore.resumeData
    })
    diagnosisVisible.value = true
  }

  const executePDF = async () => {
    try {
      isExporting.value = true
      await nextTick()
      const filename = `${resumeStore.resumeData.personalInfo.name || '简历'}.pdf`
      await exportResumePdf({ filename })
      ElMessage.success('已打开打印对话框，选择“另存为 PDF”即可导出')
    } catch (error) {
      console.error('PDF导出失败:', error)
      showDiagnosis(error, 'pdf')
    } finally {
      isExporting.value = false
    }
  }

  const executeWord = async () => {
    try {
      isExportingWord.value = true
      await nextTick()
      const name = resumeStore.resumeData.personalInfo?.name?.trim()
      const filename = `${name || '简历'}.docx`
      await exportResumeWord(resumeStore.resumeData, filename)
      ElMessage.success('Word导出成功！')
    } catch (error) {
      console.error('Word导出失败:', error)
      showDiagnosis(error, 'word')
    } finally {
      isExportingWord.value = false
    }
  }

  const executeExport = async (target) => {
    if (target === 'word') {
      await executeWord()
    } else {
      await executePDF()
    }
  }

  const exportPDF = async () => {
    if (!runPreflight('pdf')) return
    await executePDF()
  }

  const exportWord = async () => {
    if (!runPreflight('word')) return
    await executeWord()
  }

  const confirmPreflightExport = async () => {
    const target = pendingTarget
    pendingTarget = null
    preflightVisible.value = false
    if (target) {
      await executeExport(target)
    }
  }

  const cancelPreflightExport = () => {
    pendingTarget = null
    preflightVisible.value = false
  }

  const handlePreflightIssue = (issue) => {
    pendingTarget = null
    preflightVisible.value = false
    if (issue?.section) {
      onNavigate?.(issue.section)
    }
  }

  const closeDiagnosis = () => {
    diagnosisVisible.value = false
  }

  return {
    isExporting,
    isExportingWord,
    preflightVisible,
    preflightIssues,
    preflightTarget,
    diagnosisVisible,
    diagnosis,
    exportPDF,
    exportWord,
    confirmPreflightExport,
    cancelPreflightExport,
    handlePreflightIssue,
    closeDiagnosis
  }
}
