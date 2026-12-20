import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import HTMLFlipBook from 'react-pageflip'
import type { FlipBookHandle, FlipEvent } from './flipTypes'

const BASE_PAGE_HEIGHT = 1000
const ALWAYS_PORTRAIT_MIN_WIDTH = 100000

const destroyFlipBook = (handle: FlipBookHandle | null) => {
  try {
    handle?.pageFlip()?.destroy()
    return true
  } catch {
    return false
  }
}

interface BookSurfaceProps {
  width: number
  height: number
  pageRatio: number
  portrait: boolean
  startPage: number
  children: ReactNode
  onHandle: (handle: FlipBookHandle | null) => void
  onFlip: (event: FlipEvent<number>) => void
  onInit: (event: FlipEvent<unknown>) => void
}

export const BookSurface = ({ width, height, pageRatio, portrait, startPage, children, onHandle, onFlip, onInit }: BookSurfaceProps) => {
  const handleRef = useRef<FlipBookHandle>(null)
  const mountedRef = useRef(false)
  const style = useMemo(() => ({ width, height }), [width, height])

  useEffect(() => {
    mountedRef.current = true
    const handle = handleRef.current
    onHandle(handle)
    return () => {
      mountedRef.current = false
      onHandle(null)
      window.setTimeout(() => {
        if (!mountedRef.current) destroyFlipBook(handle)
      }, 0)
    }
  }, [onHandle])

  return (
    <HTMLFlipBook
      ref={handleRef}
      className="flipbook"
      style={style}
      startPage={startPage}
      size="stretch"
      width={BASE_PAGE_HEIGHT * pageRatio}
      height={BASE_PAGE_HEIGHT}
      minWidth={portrait ? ALWAYS_PORTRAIT_MIN_WIDTH : 1}
      maxWidth={ALWAYS_PORTRAIT_MIN_WIDTH}
      minHeight={1}
      maxHeight={ALWAYS_PORTRAIT_MIN_WIDTH}
      drawShadow
      flippingTime={850}
      usePortrait={portrait}
      startZIndex={1}
      autoSize={false}
      maxShadowOpacity={0.45}
      showCover
      mobileScrollSupport
      clickEventForward
      useMouseEvents
      swipeDistance={30}
      showPageCorners
      disableFlipByClick={false}
      renderOnlyPageLengthChange
      onFlip={onFlip}
      onInit={onInit}
    >
      {children}
    </HTMLFlipBook>
  )
}
