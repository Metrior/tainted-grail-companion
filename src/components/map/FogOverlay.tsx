import type { AnimationEvent, CSSProperties } from 'react'

export type FogMode = 'covered' | 'revealing' | 'hiding'

export interface FogOrigin {
  x: number
  y: number
}

const LIGHT_DRIFT_PERIOD_MS = 120000
const DARK_DRIFT_PERIOD_MS = 90000

const PUFFS = [
  { dx: '-78%', dy: '-62%', delay: 0 },
  { dx: '82%', dy: '-48%', delay: 70 },
  { dx: '-84%', dy: '52%', delay: 40 },
  { dx: '74%', dy: '70%', delay: 110 },
  { dx: '6%', dy: '-96%', delay: 150 },
  { dx: '-4%', dy: '98%', delay: 190 },
  { dx: '-98%', dy: '4%', delay: 90 },
  { dx: '96%', dy: '8%', delay: 130 },
]

const syncDriftPhase = (element: HTMLDivElement | null) => {
  if (!element) return
  const now = document.timeline.currentTime
  const time = typeof now === 'number' ? now : performance.now()
  element.style.setProperty('--fog-phase-light', `${-(time % LIGHT_DRIFT_PERIOD_MS)}ms`)
  element.style.setProperty('--fog-phase-dark', `${-(time % DARK_DRIFT_PERIOD_MS)}ms`)
}

interface FogOverlayProps {
  mode: FogMode
  label: string
  boardX: number
  boardY: number
  origin: FogOrigin
  onTransitionDone: () => void
}

export const FogOverlay = ({ mode, label, boardX, boardY, origin, onTransitionDone }: FogOverlayProps) => {
  const style = {
    '--fog-ox': `${boardX}px`,
    '--fog-oy': `${boardY}px`,
    '--fog-x': `${origin.x}%`,
    '--fog-y': `${origin.y}%`,
  } as CSSProperties

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.animationName === 'fog-clear' || event.animationName === 'fog-gather') onTransitionDone()
  }

  return (
    <div ref={syncDriftPhase} className={`fog fog--${mode}`} style={style} onAnimationEnd={handleAnimationEnd} aria-hidden>
      <div className="fog__layer fog__layer--dark" />
      <div className="fog__layer fog__layer--light" />
      {mode !== 'covered' &&
        PUFFS.map((puff) => (
          <div
            key={`${puff.dx}${puff.dy}`}
            className="fog__puff"
            style={{ '--puff-dx': puff.dx, '--puff-dy': puff.dy, '--puff-delay': `${puff.delay}ms` } as CSSProperties}
          />
        ))}
      <div className="fog__label">{label}</div>
    </div>
  )
}
