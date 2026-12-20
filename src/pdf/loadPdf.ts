import { pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

export type PdfDocument = Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>

const PDFJS_ASSETS = `${import.meta.env.BASE_URL}pdfjs/`

const documents = new Map<string, Promise<PdfDocument>>()

export const loadPdf = (url: string) => {
  const cached = documents.get(url)
  if (cached) return cached
  const task = pdfjs.getDocument({
    url,
    cMapUrl: `${PDFJS_ASSETS}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PDFJS_ASSETS}standard_fonts/`,
    wasmUrl: `${PDFJS_ASSETS}wasm/`,
    iccUrl: `${PDFJS_ASSETS}iccs/`,
  }).promise
  task.catch(() => documents.delete(url))
  documents.set(url, task)
  return task
}
