import MoreVertIcon from '@mui/icons-material/MoreVert'
import { Button, IconButton } from '@mui/material'
import {
  memo,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from 'react'
import type { LocationVariant, MapLocation } from '../../campaigns/types'
import type { PdfDocument } from '../../pdf/loadPdf'
import { HEADING_FONT, PAPER } from '../../theme'
import { FogOverlay, type FogMode, type FogOrigin } from './FogOverlay'
import { LocationFace, type LocationSide } from './LocationFace'
import { LocationMenu, type MenuAnchor } from './LocationMenu'

type Phase = 'idle' | 'revealing' | 'hiding'
type FlipMotion = 'to-back' | 'to-front'

interface MenuState {
  anchor: MenuAnchor
  open: boolean
}

export interface FogWave {
  revealDelay: number
  hideDelay: number
  origin: FogOrigin
}

interface ShownFace {
  variant: LocationVariant
  flipped: boolean
}

const DOUBLE_CLICK_WINDOW_MS = 260
const CENTER: FogOrigin = { x: 50, y: 50 }
const SIDES: LocationSide[] = ['front', 'back']

const OPEN_BUTTON_SX = {
  minWidth: 0,
  height: 32,
  px: 1.5,
  borderRadius: 999,
  border: `1px solid ${PAPER.light}`,
  color: PAPER.light,
  fontFamily: HEADING_FONT,
  fontSize: '1rem',
  letterSpacing: '0.06em',
  textShadow: '0 1px 2px rgba(0, 0, 0, 0.95), 0 0 10px rgba(0, 0, 0, 0.8)',
  boxShadow: '0 1px 4px rgba(0, 0, 0, 0.55), inset 0 0 4px rgba(0, 0, 0, 0.35)',
  '&:hover, &.Mui-focusVisible': { backgroundColor: 'transparent', color: PAPER.gold, borderColor: PAPER.gold },
}

const ROUND_BUTTON_SX = {
  backgroundColor: 'rgba(246, 237, 214, 0.94)',
  border: `1px solid ${PAPER.edge}`,
  boxShadow: '0 2px 6px rgba(46, 26, 12, 0.35)',
  '&:hover': { backgroundColor: PAPER.light },
}

const stopPropagation = (event: SyntheticEvent) => event.stopPropagation()

const originFromEvent = (event: MouseEvent<HTMLElement>): FogOrigin => {
  const rect = event.currentTarget.getBoundingClientRect()
  if (!rect.width || !rect.height || (event.clientX === 0 && event.clientY === 0)) return CENTER
  return {
    x: ((event.clientX - rect.left) / rect.width) * 100,
    y: ((event.clientY - rect.top) / rect.height) * 100,
  }
}

interface MapCardProps {
  location: MapLocation
  variant: LocationVariant
  revealed: boolean
  flipped: boolean
  hasJournalPage: boolean
  wave: FogWave
  left: number
  top: number
  width: number
  height: number
  cardsPdf: PdfDocument | null
  onReveal: (locationId: string) => void
  onConceal: (locationId: string) => void
  onToggleFlip: (locationId: string) => void
  onOpenJournal: (location: MapLocation, variant: LocationVariant) => void
  onChooseVariant: (locationId: string, variantId: string | null) => void
}

export const MapCard = memo(
  ({
    location,
    variant,
    revealed,
    flipped,
    hasJournalPage,
    wave,
    left,
    top,
    width,
    height,
    cardsPdf,
    onReveal,
    onConceal,
    onToggleFlip,
    onOpenJournal,
    onChooseVariant,
  }: MapCardProps) => {
    const [phase, setPhase] = useState<Phase>('idle')
    const [origin, setOrigin] = useState<FogOrigin>(CENTER)
    const [menu, setMenu] = useState<MenuState | null>(null)
    const [isSwapping, setIsSwapping] = useState(false)
    const [flipMotion, setFlipMotion] = useState<FlipMotion | null>(null)
    const [fogDelay, setFogDelay] = useState(0)
    const [previousRevealed, setPreviousRevealed] = useState(revealed)
    const [lastRevealedFace, setLastRevealedFace] = useState<ShownFace>({ variant, flipped })
    const clickTimerRef = useRef<number | null>(null)
    const sequenceStartedFoggedRef = useRef(false)

    if (revealed !== previousRevealed) {
      setPreviousRevealed(revealed)
      const startedHere = revealed ? phase === 'revealing' : phase === 'hiding'
      if (!startedHere) {
        setPhase(revealed ? 'revealing' : 'hiding')
        setOrigin(wave.origin)
        setFogDelay(revealed ? wave.revealDelay : wave.hideDelay)
        if (revealed) setFlipMotion(null)
      }
    }

    if (revealed && (lastRevealedFace.variant !== variant || lastRevealedFace.flipped !== flipped)) {
      setLastRevealedFace({ variant, flipped })
    }

    const closeMenu = () => setMenu((current) => (current ? { ...current, open: false } : current))

    const cancelPendingClick = () => {
      if (clickTimerRef.current === null) return
      window.clearTimeout(clickTimerRef.current)
      clickTimerRef.current = null
    }

    useEffect(
      () => () => {
        if (clickTimerRef.current !== null) window.clearTimeout(clickTimerRef.current)
      },
      [],
    )

    const startReveal = (fogOrigin: FogOrigin) => {
      setOrigin(fogOrigin)
      setFogDelay(0)
      setFlipMotion(null)
      setPhase('revealing')
      onReveal(location.id)
    }

    const startHide = (fogOrigin: FogOrigin) => {
      cancelPendingClick()
      closeMenu()
      setOrigin(fogOrigin)
      setFogDelay(0)
      setPhase('hiding')
      onConceal(location.id)
    }

    const flip = () => {
      cancelPendingClick()
      closeMenu()
      setFlipMotion(flipped ? 'to-front' : 'to-back')
      onToggleFlip(location.id)
    }

    const openJournal = () => {
      cancelPendingClick()
      closeMenu()
      if (hasJournalPage) onOpenJournal(location, variant)
    }

    const handleClick = (event: MouseEvent<HTMLDivElement>) => {
      const clickOrigin = originFromEvent(event)
      if (event.detail <= 1) sequenceStartedFoggedRef.current = !revealed
      if (sequenceStartedFoggedRef.current) {
        if (!revealed) startReveal(clickOrigin)
        return
      }
      if (event.detail === 2) {
        flip()
        return
      }
      if (event.detail > 2) return
      cancelPendingClick()
      clickTimerRef.current = window.setTimeout(() => {
        clickTimerRef.current = null
        startHide(clickOrigin)
      }, DOUBLE_CLICK_WINDOW_MS)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      if (revealed) {
        openJournal()
      } else {
        startReveal(CENTER)
      }
    }

    const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
      if (!revealed) return
      event.preventDefault()
      cancelPendingClick()
      setMenu({ anchor: { kind: 'context', top: event.clientY, left: event.clientX }, open: true })
    }

    const handleFlipEnd = (event: AnimationEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) setFlipMotion(null)
    }

    const handleArtAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) setIsSwapping(false)
    }

    const chooseVariant = (nextVariant: LocationVariant) => {
      closeMenu()
      setIsSwapping(true)
      onChooseVariant(location.id, nextVariant.id === location.variants[0].id ? null : nextVariant.id)
    }

    const hasReplacements = location.variants.length > 1
    const shownFace = revealed ? { variant, flipped } : lastRevealedFace
    const showFace = revealed || phase === 'hiding'
    const fogMode: FogMode | null =
      phase === 'revealing' ? 'revealing' : phase === 'hiding' ? 'hiding' : revealed ? null : 'covered'
    const artAnimation =
      phase === 'revealing'
        ? 'map-card__art--developing'
        : phase === 'hiding'
          ? 'map-card__art--fading'
          : isSwapping
            ? 'map-card__art--swapping'
            : ''
    const visualState = phase === 'hiding' ? 'hiding' : revealed ? 'revealed' : 'fogged'
    const flipperClasses = [
      'map-card__flipper',
      shownFace.flipped && 'map-card__flipper--flipped',
      flipMotion && `map-card__flipper--${flipMotion}`,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <>
        <div
          className={`map-card map-card--${visualState}${flipMotion ? ' map-card--flipping' : ''}`}
          style={{ left, top, width, height, '--fog-delay': `${fogDelay}ms` } as CSSProperties}
          role="button"
          tabIndex={0}
          aria-label={revealed ? `${variant.number} ${variant.name}` : `Unexplored location ${location.id}`}
          onClick={handleClick}
          onContextMenu={handleContextMenu}
          onKeyDown={handleKeyDown}
        >
          {showFace && (
            <div className={flipperClasses} onAnimationEnd={handleFlipEnd}>
              {SIDES.map((side) => (
                <div key={side} className={`map-card__side map-card__side--${side}`}>
                  <div
                    key={shownFace.variant.id}
                    className={`map-card__art ${artAnimation}`}
                    onAnimationEnd={side === 'front' ? handleArtAnimationEnd : undefined}
                  >
                    <LocationFace variant={shownFace.variant} cardsPdf={cardsPdf} width={width} side={side} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {fogMode && (
            <div className="map-card__frame">
              <FogOverlay
                mode={fogMode}
                label={location.id}
                boardX={left}
                boardY={top}
                origin={origin}
                onTransitionDone={() => setPhase('idle')}
              />
            </div>
          )}
          {revealed && (hasJournalPage || hasReplacements) && (
            <div
              className={`map-card__actions${menu?.open ? ' map-card__actions--open' : ''}`}
              onClick={stopPropagation}
              onDoubleClick={stopPropagation}
              onKeyDown={stopPropagation}
            >
              {hasJournalPage && (
                <Button
                  size="small"
                  disableRipple
                  aria-label={`Open journal page for location ${variant.number}`}
                  onClick={openJournal}
                  sx={OPEN_BUTTON_SX}
                >
                  Open
                </Button>
              )}
              {hasReplacements && (
                <IconButton
                  size="small"
                  aria-label={`Replace location ${variant.number}`}
                  aria-haspopup="menu"
                  onClick={(event) => {
                    cancelPendingClick()
                    setMenu({ anchor: { kind: 'replace', element: event.currentTarget }, open: true })
                  }}
                  sx={ROUND_BUTTON_SX}
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              )}
            </div>
          )}
        </div>
        <LocationMenu
          anchor={menu?.anchor ?? null}
          open={menu?.open ?? false}
          location={location}
          currentVariant={variant}
          hasJournalPage={hasJournalPage}
          flipped={flipped}
          onClose={closeMenu}
          onOpenJournal={openJournal}
          onFlip={flip}
          onHide={() => startHide(CENTER)}
          onChooseVariant={chooseVariant}
        />
      </>
    )
  },
)

MapCard.displayName = 'MapCard'
