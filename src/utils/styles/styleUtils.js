/**
 * 生成打印样式
 * @param {Object} globalSettings - 全局设置对象
 * @returns {string} 打印样式CSS字符串
 */
export function generatePrintStyles(globalSettings = {}) {
  const typography = globalSettings.typography || {}
  const spacing = globalSettings.spacing || {}
  const marginTop = spacing.pageMargin?.top ?? 15
  const marginRight = spacing.pageMargin?.right ?? 15
  const marginBottom = spacing.pageMargin?.bottom ?? 15
  const marginLeft = spacing.pageMargin?.left ?? 15
  const fontFamily = typography.fontFamily || 'system-ui, sans-serif'
  const baseFontSize = `${typography.baseFontSize || 14}px`
  const lineHeight = spacing.lineHeight || 1.5

  return `
    @media print {
      @page {
        size: A4 portrait;
        margin: ${marginTop}mm ${marginRight}mm ${marginBottom}mm ${marginLeft}mm;
      }

      body > *:not(#print-root),
      .editor-panel,
      .sidebar,
      .nav-panel,
      .editor-section,
      .preview-controls,
      .zoom-controls,
      .export-btn,
      .template-selector,
      .section-toolbar,
      .el-aside,
      .el-header,
      .el-footer,
      .resume-builder > *:not(.preview-section),
      .home-view > *:not(.preview-area) {
        display: none !important;
      }

      html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
      }

      .preview-section,
      .preview-area,
      .preview-container,
      .resume-preview-wrapper {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        transform: none !important;
        background: transparent !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      #resume-preview,
      #resume-preview-design {
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        font-family: ${fontFamily} !important;
        font-size: ${baseFontSize} !important;
        line-height: ${lineHeight} !important;
        background: #ffffff !important;
      }

      .section,
      .resume-section,
      .section-block,
      .experience-item,
      .education-item,
      .project-item,
      .section-header + *,
      .section-title + * {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }

      .section-title,
      h2, h3 {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }

      .page-break-before {
        page-break-before: always !important;
        break-before: page !important;
      }

      .scale-controls,
      [class*="zoom"],
      [class*="scale"],
      .el-slider {
        display: none !important;
      }
    }
  `
}
