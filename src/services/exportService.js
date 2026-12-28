import { normalizeResumeData } from '@/domain/resumeNormalizer'
import { printResume as browserPrintResume } from '@utils/pdf/browserPrint'

export function createDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function exportResumePdf({ filename }) {
  return browserPrintResume(null, { title: filename })
}

export async function exportResumeWord(resumeData, filename) {
  const { exportResumeToDocx } = await import('@utils/word/exportDocx')
  const blob = await exportResumeToDocx(normalizeResumeData(resumeData))
  createDownload(blob, filename)
  return blob
}

export async function printResume(elementId, options = {}) {
  return browserPrintResume(elementId, options)
}
