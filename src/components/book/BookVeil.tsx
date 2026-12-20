import type { AnimationEvent } from 'react'

export type VeilPhase = 'hidden' | 'covering' | 'covered' | 'clearing'

const PUFFS = ['high', 'middle', 'low', 'trailing']

interface BookVeilProps {
  phase: VeilPhase
  onCovered: () => void
  onCleared: () => void
}

export const BookVeil = ({ phase, onCovered, onCleared }: BookVeilProps) => {
  if (phase === 'hidden') return null

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.animationName === 'veil-in') onCovered()
    if (event.animationName === 'veil-out') onCleared()
  }

  return (
    <div className={`book-veil book-veil--${phase}`} onAnimationEnd={handleAnimationEnd} aria-hidden>
      <div className="book-veil__mist book-veil__mist--dark" />
      <div className="book-veil__mist book-veil__mist--light" />
      {PUFFS.map((puff) => (
        <div key={puff} className={`book-veil__puff book-veil__puff--${puff}`} />
      ))}
    </div>
  )
}
