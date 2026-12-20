import { createContext } from 'react'
import type { PdfDocument } from '../../pdf/loadPdf'

export interface FlipPageContextValue {
  pdf: PdfDocument
  renderWidth: number
  portrait: boolean
  activeCenters: number[]
  onRendered: (pageIndex: number) => void
  onReleased: (pageIndex: number) => void
}

export const FlipPageContext = createContext<FlipPageContextValue | null>(null)
