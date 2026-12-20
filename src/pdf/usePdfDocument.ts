import { useEffect, useState } from 'react'
import { loadPdf, type PdfDocument } from './loadPdf'

export type PdfDocumentState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; pdf: PdfDocument; pageRatio: number }

const LOADING: PdfDocumentState = { status: 'loading' }
const MISSING: PdfDocumentState = { status: 'missing' }

export const usePdfDocument = (url: string | undefined): PdfDocumentState => {
  const [result, setResult] = useState<{ url: string; state: PdfDocumentState } | null>(null)

  useEffect(() => {
    if (!url) return
    let active = true
    loadPdf(url)
      .then(async (pdf) => {
        const firstPage = await pdf.getPage(1)
        const viewport = firstPage.getViewport({ scale: 1 })
        if (active) {
          setResult({ url, state: { status: 'ready', pdf, pageRatio: viewport.width / viewport.height } })
        }
      })
      .catch(() => {
        if (active) setResult({ url, state: MISSING })
      })
    return () => {
      active = false
    }
  }, [url])

  if (!url) return MISSING
  return result?.url === url ? result.state : LOADING
}
