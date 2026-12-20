import { Box, CircularProgress } from '@mui/material'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useElementSize, type ElementSize } from '../../hooks/useElementSize'
import { useFullscreen } from '../../hooks/useFullscreen'
import type { PdfDocument } from '../../pdf/loadPdf'
import { PAPER, PAPER_TEXTURE } from '../../theme'
import { usePdfDocument } from '../../pdf/usePdfDocument'
import { BookControls } from './BookControls'
import { BookSurface } from './BookSurface'
import { BookVeil, type VeilPhase } from './BookVeil'
import { FlipPage } from './FlipPage'
import { FlipPageContext } from './flipPageContext'
import { MissingBook } from './MissingBook'
import {
  clampPage,
  spreadBounds,
  visiblePageIndices,
  type FlipBookHandle,
  type FlipEvent,
  type PageFlipApi,
} from './flipTypes'

const PORTRAIT_GAIN = 1.3
const RENDER_WIDTH_STEP = 120
const MIN_RENDER_WIDTH = 240
const FLIP_DELAY_MS = 120
const BUSY_RETRY_MS = 150
const VEIL_RENDER_CHECK_MS = 60
const VEIL_MAX_WAIT_MS = 1100
const VEIL_MIN_COVER_MS = 120

const choosePortrait = (area: ElementSize, pageRatio: number) => {
  const spreadPageWidth = Math.min(area.width / 2, area.height * pageRatio)
  const singlePageWidth = Math.min(area.width, area.height * pageRatio)
  return singlePageWidth > spreadPageWidth * PORTRAIT_GAIN
}

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"]'))

const runOnPageFlip = (handle: FlipBookHandle | null, action: (api: PageFlipApi) => void) => {
  const api = handle?.pageFlip()
  if (!api) return false
  try {
    action(api)
    return true
  } catch {
    return false
  }
}

const prepareAdjacentFlip = (
  api: PageFlipApi,
  targetIndex: number,
  portrait: boolean,
  numPages: number,
  turnSilently: (pageIndex: number) => void,
) => {
  const current = spreadBounds(api.getCurrentPageIndex(), portrait, numPages)
  const target = spreadBounds(targetIndex, portrait, numPages)
  if (target.start > current.end) {
    if (target.start - 1 > current.end) turnSilently(target.start - 1)
    return 'next'
  }
  if (target.end < current.start) {
    if (target.end + 1 < current.start) turnSilently(target.end + 1)
    return 'prev'
  }
  return null
}

interface FlipBookViewProps {
  pdf: PdfDocument
  pageRatio: number
  page: number
  veilKey: number
  isFullscreen: boolean
  onPageChange: (page: number) => void
  onToggleFullscreen: () => void
}

const FlipBookView = ({
  pdf,
  pageRatio,
  page,
  veilKey,
  isFullscreen,
  onPageChange,
  onToggleFullscreen,
}: FlipBookViewProps) => {
  const numPages = pdf.numPages
  const requestedIndex = clampPage(page, numPages) - 1
  const areaRef = useRef<HTMLDivElement>(null)
  const area = useElementSize(areaRef)
  const isMeasured = area.width > 0 && area.height > 0
  const portrait = isMeasured && choosePortrait(area, pageRatio)
  const pageWidth = Math.max(
    1,
    Math.floor(portrait ? Math.min(area.width, area.height * pageRatio) : Math.min(area.width / 2, area.height * pageRatio)),
  )
  const pageHeight = Math.ceil(pageWidth / pageRatio)
  const bookWidth = portrait ? pageWidth : pageWidth * 2
  const renderWidth = Math.max(MIN_RENDER_WIDTH, Math.ceil(pageWidth / RENDER_WIDTH_STEP) * RENDER_WIDTH_STEP)

  const [shownIndex, setShownIndex] = useState(requestedIndex)
  const [veil, setVeil] = useState<{ key: number; phase: VeilPhase }>({ key: veilKey, phase: 'hidden' })
  if (veil.key !== veilKey) {
    setVeil({ key: veilKey, phase: 'covering' })
  }
  const veilPhase: VeilPhase = veil.key === veilKey ? veil.phase : 'covering'

  const handleRef = useRef<FlipBookHandle | null>(null)
  const silentRef = useRef(false)
  const renderedPagesRef = useRef(new Set<number>())
  const latestRef = useRef({ page, onPageChange, portrait, numPages, shownIndex, veilPhase })

  useLayoutEffect(() => {
    latestRef.current = { ...latestRef.current, page, onPageChange, portrait, numPages, veilPhase }
  })

  const handlePageRendered = useCallback((pageIndex: number) => {
    renderedPagesRef.current.add(pageIndex)
  }, [])

  const handlePageReleased = useCallback((pageIndex: number) => {
    renderedPagesRef.current.delete(pageIndex)
  }, [])

  const showIndex = useCallback((index: number) => {
    setShownIndex(index)
    latestRef.current.shownIndex = index
    if (silentRef.current) return
    const latest = latestRef.current
    const visible = visiblePageIndices(index, latest.portrait, latest.numPages)
    const requested = clampPage(latest.page, latest.numPages) - 1
    latest.onPageChange((visible.includes(requested) ? requested : visible[0]) + 1)
  }, [])

  const handleFlip = useCallback((event: FlipEvent<number>) => showIndex(event.data), [showIndex])

  const handleInit = useCallback(
    (event: FlipEvent<unknown>) => showIndex(event.object.getCurrentPageIndex()),
    [showIndex],
  )

  const handleHandle = useCallback((handle: FlipBookHandle | null) => {
    handleRef.current = handle
  }, [])

  const turnSilently = useCallback((pageIndex: number) => {
    silentRef.current = true
    try {
      runOnPageFlip(handleRef.current, (api) => api.turnToPage(pageIndex))
    } finally {
      silentRef.current = false
    }
  }, [])

  useEffect(() => {
    const { shownIndex: current, portrait: isPortrait, veilPhase: currentVeilPhase } = latestRef.current
    if (currentVeilPhase !== 'hidden') return
    if (visiblePageIndices(current, isPortrait, numPages).includes(requestedIndex)) return
    let timer = 0
    let frame = 0

    const flipTowardsRequestedPage = () =>
      runOnPageFlip(handleRef.current, (api) => {
        if (api.getState() !== 'read') {
          timer = window.setTimeout(flipTowardsRequestedPage, BUSY_RETRY_MS)
          return
        }
        const direction = prepareAdjacentFlip(api, requestedIndex, latestRef.current.portrait, numPages, turnSilently)
        if (!direction) return
        frame = window.requestAnimationFrame(() =>
          runOnPageFlip(handleRef.current, (flipApi) =>
            direction === 'next' ? flipApi.flipNext('top') : flipApi.flipPrev('top'),
          ),
        )
      })

    timer = window.setTimeout(flipTowardsRequestedPage, FLIP_DELAY_MS)
    return () => {
      window.clearTimeout(timer)
      window.cancelAnimationFrame(frame)
    }
  }, [requestedIndex, numPages, turnSilently])

  const handleVeilCovered = useCallback(() => {
    const latest = latestRef.current
    runOnPageFlip(handleRef.current, (api) => api.turnToPage(clampPage(latest.page, latest.numPages) - 1))
    setVeil((current) => ({ ...current, phase: 'covered' }))
  }, [])

  const handleVeilCleared = useCallback(() => {
    setVeil((current) => ({ ...current, phase: 'hidden' }))
  }, [])

  useEffect(() => {
    if (veilPhase !== 'covered') return
    const startedAt = performance.now()
    const checkRendered = () => {
      const latest = latestRef.current
      const visible = visiblePageIndices(latest.shownIndex, latest.portrait, latest.numPages)
      const elapsed = performance.now() - startedAt
      const isReady = visible.every((pageIndex) => renderedPagesRef.current.has(pageIndex))
      if ((isReady && elapsed >= VEIL_MIN_COVER_MS) || elapsed >= VEIL_MAX_WAIT_MS) {
        setVeil((current) => ({ ...current, phase: 'clearing' }))
      } else {
        timer = window.setTimeout(checkRendered, VEIL_RENDER_CHECK_MS)
      }
    }
    let timer = window.setTimeout(checkRendered, VEIL_RENDER_CHECK_MS)
    return () => window.clearTimeout(timer)
  }, [veilPhase])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => runOnPageFlip(handleRef.current, (api) => api.update()))
    return () => window.cancelAnimationFrame(frame)
  }, [area.width, area.height])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      event.stopPropagation()
      runOnPageFlip(handleRef.current, (api) => (event.key === 'ArrowLeft' ? api.flipPrev('top') : api.flipNext('top')))
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [])

  const pages = useMemo(
    () => Array.from({ length: numPages }, (_, index) => <FlipPage key={index} index={index} />),
    [numPages],
  )

  const contextValue = useMemo(
    () => ({
      pdf,
      renderWidth,
      portrait,
      activeCenters: [shownIndex, requestedIndex],
      onRendered: handlePageRendered,
      onReleased: handlePageReleased,
    }),
    [pdf, renderWidth, portrait, shownIndex, requestedIndex, handlePageRendered, handlePageReleased],
  )

  const visible = visiblePageIndices(shownIndex, portrait, numPages)
  const firstVisible = visible[0]
  const lastVisible = visible[visible.length - 1]
  const label = visible.length > 1 ? `Pages ${firstVisible + 1}–${lastVisible + 1}` : `Page ${firstVisible + 1}`

  return (
    <>
      <Box
        ref={areaRef}
        sx={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isMeasured && (
          <FlipPageContext.Provider value={contextValue}>
            <BookSurface
              key={portrait ? 'portrait' : 'landscape'}
              width={bookWidth}
              height={pageHeight}
              pageRatio={pageRatio}
              portrait={portrait}
              startPage={shownIndex}
              onHandle={handleHandle}
              onFlip={handleFlip}
              onInit={handleInit}
            >
              {pages}
            </BookSurface>
          </FlipPageContext.Provider>
        )}
        <BookVeil phase={veilPhase} onCovered={handleVeilCovered} onCleared={handleVeilCleared} />
      </Box>
      <BookControls
        label={label}
        numPages={numPages}
        canPrev={firstVisible > 0}
        canNext={lastVisible < numPages - 1}
        onFirst={() => onPageChange(1)}
        onPrev={() => runOnPageFlip(handleRef.current, (api) => api.flipPrev('top'))}
        onNext={() => runOnPageFlip(handleRef.current, (api) => api.flipNext('top'))}
        onLast={() => onPageChange(numPages)}
        onJump={(target) => onPageChange(clampPage(target, numPages))}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
    </>
  )
}

interface PdfBookProps {
  file: string
  page: number
  veilKey?: number
  fullscreenActions?: ReactNode
  onPageChange: (page: number) => void
}

const FULLSCREEN_SX = {
  position: 'fixed',
  inset: 0,
  zIndex: 1400,
  pt: { xs: 1.5, md: 3 },
  backgroundColor: PAPER.base,
  backgroundImage: [
    'radial-gradient(ellipse at 50% 35%, rgba(255, 250, 232, 0.6), transparent 60%)',
    'radial-gradient(ellipse at center, transparent 55%, rgba(84, 52, 20, 0.35) 100%)',
    PAPER_TEXTURE,
  ].join(', '),
} as const

export const PdfBook = ({ file, page, veilKey = 0, fullscreenActions, onPageChange }: PdfBookProps) => {
  const pdfState = usePdfDocument(file)
  const rootRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle } = useFullscreen(rootRef)

  return (
    <Box
      ref={rootRef}
      sx={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        px: { xs: 1, md: 4 },
        pt: 2,
        ...(isFullscreen ? FULLSCREEN_SX : {}),
      }}
    >
      {isFullscreen && fullscreenActions && (
        <Box sx={{ position: 'absolute', top: { xs: 10, md: 16 }, right: { xs: 10, md: 20 }, zIndex: 40 }}>
          {fullscreenActions}
        </Box>
      )}
      {pdfState.status === 'loading' && (
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      )}
      {pdfState.status === 'missing' && <MissingBook />}
      {pdfState.status === 'ready' && (
        <FlipBookView
          pdf={pdfState.pdf}
          pageRatio={pdfState.pageRatio}
          page={page}
          veilKey={veilKey}
          isFullscreen={isFullscreen}
          onPageChange={onPageChange}
          onToggleFullscreen={() => void toggle()}
        />
      )}
    </Box>
  )
}
