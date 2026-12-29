import type { ParseResult, PdfTextItem } from './types'
import { parseStatementFromItems } from './parseStatement'

async function loadPdfJs() {
  if (typeof window === 'undefined') {
    return import('pdfjs-dist/legacy/build/pdf.mjs')
  }
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  return pdfjs
}

export async function extractPdfTextItems(
  data: ArrayBuffer | Uint8Array,
): Promise<{ items: PdfTextItem[]; pageCount: number }> {
  const pdfjs = await loadPdfJs()
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
  const loadingTask = pdfjs.getDocument({
    data: bytes,
    useSystemFonts: true,
  })
  const pdf = await loadingTask.promise
  const items: PdfTextItem[] = []

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    for (const entry of content.items) {
      if (!('str' in entry) || typeof entry.str !== 'string') continue
      const transform = entry.transform
      items.push({
        str: entry.str,
        x: transform[4] ?? 0,
        y: transform[5] ?? 0,
        width: entry.width ?? 0,
        height: entry.height ?? 0,
        page: pageNumber,
      })
    }
  }

  return { items, pageCount: pdf.numPages }
}

export async function parseStatementPdf(
  data: ArrayBuffer | Uint8Array,
  options: { sourceFile: string },
): Promise<ParseResult> {
  const { items, pageCount } = await extractPdfTextItems(data)
  return parseStatementFromItems(items, { sourceFile: options.sourceFile, pageCount })
}
