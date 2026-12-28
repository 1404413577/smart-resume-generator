// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

const { printResumeMock, exportResumeToDocxMock } = vi.hoisted(() => ({
  printResumeMock: vi.fn(),
  exportResumeToDocxMock: vi.fn()
}))

vi.mock('@utils/pdf/browserPrint', () => ({
  printResume: printResumeMock
}))

vi.mock('@utils/word/exportDocx', () => ({
  exportResumeToDocx: exportResumeToDocxMock
}))

import { exportResumePdf, exportResumeWord } from '@/services/exportService'

describe('exportService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    URL.createObjectURL = vi.fn(() => 'blob:mock')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  })

  it('exports PDF through browser print', async () => {
    await exportResumePdf({ filename: '张三.pdf' })
    expect(printResumeMock).toHaveBeenCalledWith(null, { title: '张三.pdf' })
  })

  it('normalizes data and downloads docx', async () => {
    exportResumeToDocxMock.mockResolvedValue(new Blob(['docx']))

    await exportResumeWord({ personalInfo: { position: '前端工程师' } }, '张三.docx')

    expect(exportResumeToDocxMock).toHaveBeenCalledTimes(1)
    const normalized = exportResumeToDocxMock.mock.calls[0][0]
    expect(normalized.personalInfo.targetPosition).toBe('前端工程师')
    expect(normalized.workExperience).toEqual([])
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock')
  })
})
