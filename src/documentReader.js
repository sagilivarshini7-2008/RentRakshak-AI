import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export async function readPDF(file) {
  if (file.type !== 'application/pdf') {
    throw new Error('Please upload a PDF document.')
  }

  const arrayBuffer = await file.arrayBuffer()

  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer
  }).promise

  const pages = []
  let fullText = ''

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()

    const pageText = content.items
      .map(item => item.str)
      .join(' ')
      .trim()

    pages.push({
      pageNumber,
      text: pageText
    })

    fullText += `\n\nPAGE ${pageNumber}\n${pageText}`
  }

  if (!fullText.trim()) {
    throw new Error(
      'No readable text found. This PDF may be scanned. Try uploading a clear photo or scanned document.'
    )
  }

  return {
    totalPages: pdf.numPages,
    pages,
    fullText
  }
}