const PAGE = { width: 210, height: 297, left: 18, right: 18, top: 20, bottom: 18 }

export async function exportBriefPdf(data, brief) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ format: 'a4', unit: 'mm', compress: true })
  const contentWidth = PAGE.width - PAGE.left - PAGE.right
  let y = PAGE.top

  const newPage = () => {
    pdf.addPage()
    y = PAGE.top
  }

  const ensureSpace = (height) => {
    if (y + height > PAGE.height - PAGE.bottom) newPage()
  }

  const addLines = (text, { size = 10, color = [55, 63, 57], indent = 0, lineHeight = 5.2 } = {}) => {
    const safeText = String(text ?? '').trim()
    if (!safeText) return
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(size)
    pdf.setTextColor(...color)
    const lines = pdf.splitTextToSize(safeText, contentWidth - indent)
    lines.forEach((line) => {
      ensureSpace(lineHeight)
      pdf.text(line, PAGE.left + indent, y)
      y += lineHeight
    })
  }

  const addSection = (title) => {
    ensureSpace(15)
    y += 4
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(12)
    pdf.setTextColor(34, 54, 40)
    pdf.text(title, PAGE.left, y)
    y += 3
    pdf.setDrawColor(219, 227, 220)
    pdf.setLineWidth(0.25)
    pdf.line(PAGE.left, y, PAGE.width - PAGE.right, y)
    y += 6
  }

  const addItems = (items, renderItem, emptyText) => {
    if (!items?.length) {
      addLines(emptyText, { size: 9, color: [112, 122, 114] })
      return
    }
    items.forEach((item, index) => {
      const title = typeof item === 'string' ? item : item.title
      ensureSpace(10)
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(10)
      pdf.setTextColor(41, 51, 44)
      const titleLines = pdf.splitTextToSize(`${index + 1}. ${title || 'Item'}`, contentWidth - 2)
      titleLines.forEach((line) => {
        ensureSpace(5)
        pdf.text(line, PAGE.left + 2, y)
        y += 5
      })
      renderItem(item)
      y += 2
    })
  }

  // First page begins with the document title so no blank page is created.
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(23)
  pdf.setTextColor(31, 44, 35)
  pdf.text('Project Brief', PAGE.left, y + 5)
  y += 12
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(105, 116, 107)
  pdf.text('BRIEFREADY  ·  SOURCE-GROUNDED PROJECT DOCUMENT', PAGE.left, y)
  y += 7
  pdf.setDrawColor(116, 173, 126)
  pdf.setLineWidth(0.8)
  pdf.line(PAGE.left, y, PAGE.left + 24, y)
  y += 5

  addSection('Original Request')
  addLines(data.original_request, { size: 9.5, lineHeight: 5.1 })

  addSection('Confirmed Requirements')
  addItems(data.confirmed, (item) => {
    if (item.description) addLines(item.description, { indent: 4 })
    if (item.evidence) addLines(`Evidence: “${item.evidence.replace(/^“|”$/g, '')}”`, { size: 8.5, color: [86, 104, 90], indent: 4 })
  }, 'No confirmed requirements were identified.')

  addSection('Unclear Requirements')
  addItems(data.unclear, (item) => {
    if (item.reason) addLines(item.reason, { indent: 4 })
    if (item.evidence) addLines(`Evidence: “${item.evidence.replace(/^“|”$/g, '')}”`, { size: 8.5, color: [86, 104, 90], indent: 4 })
  }, 'No unclear requirements were identified.')

  addSection('Missing Requirements')
  addItems(data.missing, (item) => {
    if (item.reason) addLines(item.reason, { indent: 4 })
  }, 'No missing requirements were identified.')

  addSection('Clarification Questions')
  addItems(data.questions, () => {}, 'No clarification questions were generated.')

  addSection('Generated Project Brief')
  addLines(brief, { size: 9.5, lineHeight: 5.1 })

  addSection('Implementation Checklist')
  addItems(data.checklist, (item) => {
    const status = item.completed ? 'Complete' : (item.status || 'To do')
    if (typeof item === 'string') return
    addLines(`${status}${item.detail ? ` · ${item.detail}` : ''}`, { size: 8.5, color: [92, 105, 94], indent: 4 })
  }, 'Deliverables remain to be confirmed.')

  const pageCount = pdf.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(135, 145, 137)
    pdf.text('BriefReady · Facts stay facts. Unknowns stay visible.', PAGE.left, PAGE.height - 9)
    pdf.text(`${page} / ${pageCount}`, PAGE.width - PAGE.right, PAGE.height - 9, { align: 'right' })
  }

  pdf.save('briefready-project-brief.pdf')
}
