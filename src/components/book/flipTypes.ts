export interface PageFlipApi {
  flipNext: (corner?: 'top' | 'bottom') => void
  flipPrev: (corner?: 'top' | 'bottom') => void
  turnToPage: (pageIndex: number) => void
  getCurrentPageIndex: () => number
  getState: () => 'user_fold' | 'fold_corner' | 'flipping' | 'read'
  update: () => void
  destroy: () => void
}

export interface FlipBookHandle {
  pageFlip: () => PageFlipApi | undefined
}

export interface FlipEvent<T> {
  data: T
  object: PageFlipApi
}

export const spreadBounds = (pageIndex: number, portrait: boolean, numPages: number) => {
  if (portrait || pageIndex === 0) return { start: pageIndex, end: pageIndex }
  const start = pageIndex % 2 === 1 ? pageIndex : pageIndex - 1
  return { start, end: Math.min(start + 1, numPages - 1) }
}

export const visiblePageIndices = (shownIndex: number, portrait: boolean, numPages: number) => {
  const { start, end } = spreadBounds(shownIndex, portrait, numPages)
  return start === end ? [start] : [start, end]
}

export const clampPage = (page: number, numPages: number) => Math.min(Math.max(1, Math.round(page) || 1), numPages)
