import { useContext, useEffect, useState, type Ref } from 'react'
import { Page } from 'react-pdf'
import type { PdfDocument } from '../../pdf/loadPdf'
import { FlipPageContext } from './flipPageContext'

const PAGES_BEFORE = 3
const PAGES_AFTER = 4
const MAX_PIXEL_RATIO = 2

const PageFog = ({ isClear }: { isClear: boolean }) => (
  <div className={`page-fog${isClear ? ' page-fog--clear' : ''}`} aria-hidden>
    <div className="page-fog__layer page-fog__layer--dark" />
    <div className="page-fog__layer page-fog__layer--light" />
  </div>
)

interface RenderedPageProps {
  pdf: PdfDocument
  index: number
  width: number
  onRendered: (pageIndex: number) => void
}

const RenderedPage = ({ pdf, index, width, onRendered }: RenderedPageProps) => {
  const [isRendered, setIsRendered] = useState(false)

  return (
    <>
      <Page
        pdf={pdf}
        pageNumber={index + 1}
        width={width}
        devicePixelRatio={Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        suspense={false}
        loading={null}
        error={null}
        onRenderSuccess={() => {
          setIsRendered(true)
          onRendered(index)
        }}
      />
      <PageFog isClear={isRendered} />
    </>
  )
}

interface FlipPageProps {
  index: number
  ref?: Ref<HTMLDivElement>
}

export const FlipPage = ({ index, ref }: FlipPageProps) => {
  const context = useContext(FlipPageContext)
  if (!context) throw new Error('FlipPage must be rendered inside a flip book')
  const { pdf, renderWidth, portrait, activeCenters, onRendered, onReleased } = context

  const isActive = activeCenters.some((center) => index >= center - PAGES_BEFORE && index <= center + PAGES_AFTER)

  useEffect(() => {
    if (!isActive) return
    return () => onReleased(index)
  }, [isActive, index, renderWidth, onReleased])

  const side = !portrait && index % 2 === 1 ? 'left' : 'right'

  return (
    <div ref={ref} className={`flip-page flip-page--${side}`}>
      {isActive ? (
        <RenderedPage key={renderWidth} pdf={pdf} index={index} width={renderWidth} onRendered={onRendered} />
      ) : (
        <PageFog isClear={false} />
      )}
    </div>
  )
}
