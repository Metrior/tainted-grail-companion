import MoreVertIcon from '@mui/icons-material/MoreVert'
import { IconButton } from '@mui/material'
import { memo, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { LocationVariant, MapLocation } from '../../campaigns/types'
import type { PdfDocument } from '../../pdf/loadPdf'
import { PAPER } from '../../theme'
import { FogOverlay, type FogMode, type FogOrigin } from './FogOverlay'
import { LocationFace } from './LocationFace'
import { LocationMenu } from './LocationMenu'

type Phase = 'idle' | 'revealing' | 'hiding'

const DOUBLE_CLICK_WINDOW_MS = 260
const CENTER: FogOrigin = { x: 50, y: 50 }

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
  hasJournalPage: boolean
  left: number
  top: number
  width: number
  height: number
  cardsPdf: PdfDocument | null
  onReveal: (locationId: string) => void
  onConceal: (locationId: string) => void
  onOpenJournal: (location: MapLocation, variant: LocationVariant) => void
  onChooseVariant: (locationId: string, variantId: string | null) => void
}

export const MapCard = memo(
  ({
    location,
    variant,
    revealed,
    hasJournalPage,
    left,
    top,
    width,
    height,
    cardsPdf,
    onReveal,
    onConceal,
    onOpenJournal,
    onChooseVariant,
  }: MapCardProps) => {
    const [phase, setPhase] = useState<Phase>('idle')
    const [origin, setOrigin] = useState<FogOrigin>(CENTER)
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
    const [isSwapping, setIsSwapping] = useState(false)
    const clickTimerRef = useRef<number | null>(null)
    const sequenceStartedFoggedRef = useRef(false)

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
      setPhase('revealing')
      onReveal(location.id)
    }

    const startHide = (fogOrigin: FogOrigin) => {
      cancelPendingClick()
      setMenuAnchor(null)
      setOrigin(fogOrigin)
      setPhase('hiding')
      onConceal(location.id)
    }

    const openJournal = () => {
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
        cancelPendingClick()
        openJournal()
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

    const chooseVariant = (nextVariant: LocationVariant) => {
      setMenuAnchor(null)
      setIsSwapping(true)
      onChooseVariant(location.id, nextVariant.id === location.variants[0].id ? null : nextVariant.id)
    }

    const showFace = revealed || phase === 'hiding'
    const fogMode: FogMode | null =
      phase === 'revealing' ? 'revealing' : phase === 'hiding' ? 'hiding' : revealed ? null : 'covered'
    const faceAnimation =
      phase === 'revealing'
        ? 'map-card__face--developing'
        : phase === 'hiding'
          ? 'map-card__face--fading'
          : isSwapping
            ? 'map-card__face--swapping'
            : ''
    const visualState = phase === 'hiding' ? 'hiding' : revealed ? 'revealed' : 'fogged'

    return (
      <>
        <div
          className={`map-card map-card--${visualState}`}
          style={{ left, top, width, height }}
          role="button"
          tabIndex={0}
          aria-label={revealed ? `${variant.number} ${variant.name}` : `Unexplored location ${location.id}`}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          <div className="map-card__frame">
            {showFace && (
              <div key={variant.id} className={`map-card__face ${faceAnimation}`} onAnimationEnd={() => setIsSwapping(false)}>
                <LocationFace variant={variant} cardsPdf={cardsPdf} width={width} />
              </div>
            )}
            {fogMode && (
              <FogOverlay
                mode={fogMode}
                label={location.id}
                boardX={left}
                boardY={top}
                origin={origin}
                onTransitionDone={() => setPhase('idle')}
              />
            )}
          </div>
          {revealed && (
            <IconButton
              className={`map-card__menu${menuAnchor ? ' map-card__menu--open' : ''}`}
              size="small"
              aria-label={`Options for location ${variant.number}`}
              aria-haspopup="menu"
              onClick={(event) => {
                event.stopPropagation()
                cancelPendingClick()
                setMenuAnchor(event.currentTarget)
              }}
              onDoubleClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
              sx={{
                backgroundColor: 'rgba(246, 237, 214, 0.94)',
                border: `1px solid ${PAPER.edge}`,
                boxShadow: '0 2px 6px rgba(46, 26, 12, 0.35)',
                '&:hover': { backgroundColor: PAPER.light },
              }}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
          )}
        </div>
        <LocationMenu
          anchorEl={menuAnchor}
          location={location}
          currentVariant={variant}
          hasJournalPage={hasJournalPage}
          onClose={() => setMenuAnchor(null)}
          onOpenJournal={() => {
            setMenuAnchor(null)
            openJournal()
          }}
          onHide={() => startHide(CENTER)}
          onChooseVariant={chooseVariant}
        />
      </>
    )
  },
)

MapCard.displayName = 'MapCard'
