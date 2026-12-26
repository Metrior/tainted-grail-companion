import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchContentRef,
  type ReactZoomPanPinchRef,
} from 'react-zoom-pan-pinch'
import { currentVariantOf, resolveLocationPage } from '../campaigns/locations'
import type { LocationVariant, MapLocation } from '../campaigns/types'
import { MapCard, type FogWave } from '../components/map/MapCard'
import { MapControls } from '../components/map/MapControls'
import { useSmoothZoom } from '../hooks/useSmoothZoom'
import { usePdfDocument } from '../pdf/usePdfDocument'
import { useActiveCampaign } from '../state/useCampaign'
import { useMapProgress } from '../state/useMapProgress'
import { PAPER, PAPER_TEXTURE } from '../theme'

const BOARD_PADDING = 140
const MIN_SCALE = 0.12
const MAX_SCALE = 3
const BUTTON_ZOOM_FACTOR = 1.4
const FIT_OPTIONS = { maxScale: 1, animationTime: 450 }
const GRID_LINE = 'rgba(106, 82, 56, 0.13)'
const WAVE_SPREAD_MS = 900

type ConfirmAction = 'cover' | 'reveal'

const NO_WAVE: FogWave = { revealDelay: 0, hideDelay: 0, origin: { x: 50, y: 50 } }

const CONFIRM_TEXT: Record<ConfirmAction, { title: string; body: (campaign: string) => string; action: string }> = {
  cover: {
    title: 'Cover the map in fog?',
    body: (campaign) =>
      `Every location of ${campaign} will be hidden again and replaced locations will return to their original cards. Use this when you start a new playthrough.`,
    action: 'Cover in fog',
  },
  reveal: {
    title: 'Clear the fog from the whole map?',
    body: (campaign) =>
      `Every location of ${campaign} will be revealed, so the map will no longer show which locations you have explored.`,
    action: 'Clear the fog',
  },
}

const fitOnInit = (ref: ReactZoomPanPinchRef) => {
  ref.fitToView({ maxScale: 1, animationTime: 0 })
}

interface MapLegendProps {
  explored: number
  total: number
}

const MapLegend = ({ explored, total }: MapLegendProps) => (
  <Paper
    elevation={6}
    sx={{ position: 'absolute', top: { xs: 12, md: 20 }, left: { xs: 12, md: 20 }, px: 2.5, py: 1.5, width: { xs: 170, sm: 280 }, zIndex: 5 }}
  >
    <Typography variant="overline" color="text.secondary">
      Explored
    </Typography>
    <Typography variant="h5" component="p" sx={{ lineHeight: 1.1 }}>
      {explored}
      <Box component="span" sx={{ color: 'text.secondary', fontSize: '0.8em' }}>
        {` / ${total}`}
      </Box>
    </Typography>
    <LinearProgress
      variant="determinate"
      color="secondary"
      value={total ? (explored / total) * 100 : 0}
      sx={{ my: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(125, 38, 33, 0.15)' }}
    />
    <Box
      component="ul"
      sx={{ display: { xs: 'none', sm: 'block' }, m: 0, pl: 2.25, color: 'text.secondary', fontSize: '0.92rem', lineHeight: 1.45 }}
    >
      <li>Click the fog to explore a location</li>
      <li>Click a location to hide it again</li>
      <li>Double-click a location to flip the card</li>
      <li>Hover a location and press Open to read its journal page</li>
      <li>Right-click a location for more options</li>
    </Box>
  </Paper>
)

export const MapPage = () => {
  const campaign = useActiveCampaign()
  const navigate = useNavigate()
  const { revealed, flipped, variants, reveal, revealAll, conceal, toggleFlip, chooseVariant, resetMap } =
    useMapProgress(campaign.id)
  const cardsState = usePdfDocument(campaign.map.cardsFile)
  const cardsPdf = cardsState.status === 'ready' ? cardsState.pdf : null
  const [confirmation, setConfirmation] = useState<{ action: ConfirmAction; open: boolean }>({
    action: 'cover',
    open: false,
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const transformRef = useRef<ReactZoomPanPinchContentRef>(null)
  const zoomBy = useSmoothZoom(containerRef, transformRef, MIN_SCALE, MAX_SCALE)
  const { cardWidth, cardHeight, locations } = campaign.map

  const board = useMemo(() => {
    const minX = Math.min(...locations.map((location) => location.x))
    const minY = Math.min(...locations.map((location) => location.y))
    const maxX = Math.max(...locations.map((location) => location.x))
    const maxY = Math.max(...locations.map((location) => location.y))
    return {
      width: (maxX - minX + 1) * cardWidth + BOARD_PADDING * 2,
      height: (maxY - minY + 1) * cardHeight + BOARD_PADDING * 2,
      leftOf: (location: MapLocation) => BOARD_PADDING + (location.x - minX) * cardWidth,
      topOf: (location: MapLocation) => BOARD_PADDING + (location.y - minY) * cardHeight,
    }
  }, [locations, cardWidth, cardHeight])

  const waves = useMemo(() => {
    const centerX = board.width / 2
    const centerY = board.height / 2
    const offsets = locations.map((location) => {
      const dx = board.leftOf(location) + cardWidth / 2 - centerX
      const dy = board.topOf(location) + cardHeight / 2 - centerY
      return { location, dx, dy, distance: Math.hypot(dx, dy) }
    })
    const farthest = Math.max(1, ...offsets.map((offset) => offset.distance))
    return new Map<string, FogWave>(
      offsets.map(({ location, dx, dy, distance }) => {
        const closeness = distance / farthest
        const towardsCenter =
          distance > 0 ? { x: 50 - (dx / distance) * 50, y: 50 - (dy / distance) * 50 } : { x: 50, y: 50 }
        return [
          location.id,
          {
            revealDelay: Math.round(closeness * WAVE_SPREAD_MS),
            hideDelay: Math.round((1 - closeness) * WAVE_SPREAD_MS),
            origin: towardsCenter,
          },
        ]
      }),
    )
  }, [board, locations, cardWidth, cardHeight])

  const closeConfirmation = () => setConfirmation((current) => ({ ...current, open: false }))

  const confirm = () => {
    if (confirmation.action === 'cover') resetMap()
    if (confirmation.action === 'reveal') revealAll(locations.map((location) => location.id))
    closeConfirmation()
  }

  const confirmText = CONFIRM_TEXT[confirmation.action]

  const openJournal = useCallback(
    (location: MapLocation, variant: LocationVariant) => {
      const page = resolveLocationPage(campaign, location, variant)
      if (page !== null) navigate(`/journal?page=${page}`)
    },
    [campaign, navigate],
  )

  const exploredCount = locations.filter((location) => revealed.has(location.id)).length

  if (locations.length === 0) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <Typography variant="h5">No map cards are configured for this campaign yet.</Typography>
      </Box>
    )
  }

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        backgroundColor: '#2a1a0d',
        backgroundImage: `radial-gradient(ellipse at 50% 40%, rgba(120, 78, 38, 0.55), rgba(20, 11, 4, 0.9) 75%), ${PAPER_TEXTURE}`,
      }}
    >
      <TransformWrapper
        ref={transformRef}
        minScale={MIN_SCALE}
        maxScale={MAX_SCALE}
        limitToBounds={false}
        onInit={fitOnInit}
        doubleClick={{ disabled: true }}
        panning={{ suppressClickAfterPan: true, allowRightClickPan: false }}
        wheel={{ disabled: true }}
      >
        {({ fitToView }) => (
          <>
            <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
              <Box
                sx={{
                  position: 'relative',
                  width: board.width,
                  height: board.height,
                  borderRadius: '10px',
                  backgroundColor: '#d9c49a',
                  backgroundImage: [
                    'radial-gradient(ellipse at center, rgba(255, 248, 226, 0.55), rgba(255, 248, 226, 0) 62%)',
                    'radial-gradient(ellipse at center, transparent 60%, rgba(92, 58, 24, 0.5) 100%)',
                    `linear-gradient(${GRID_LINE} 1px, transparent 1px)`,
                    `linear-gradient(90deg, ${GRID_LINE} 1px, transparent 1px)`,
                    PAPER_TEXTURE,
                  ].join(', '),
                  backgroundSize: `auto, auto, ${cardWidth}px ${cardHeight}px, ${cardWidth}px ${cardHeight}px, 300px 300px`,
                  backgroundPosition: `0 0, 0 0, ${BOARD_PADDING}px ${BOARD_PADDING}px, ${BOARD_PADDING}px ${BOARD_PADDING}px, 0 0`,
                  boxShadow: `0 30px 90px rgba(0, 0, 0, 0.6), inset 0 0 0 2px ${PAPER.edge}, inset 0 0 70px rgba(92, 58, 24, 0.45)`,
                }}
              >
                {locations.map((location) => {
                  const variant = currentVariantOf(location, variants[location.id])
                  return (
                    <MapCard
                      key={location.id}
                      location={location}
                      variant={variant}
                      revealed={revealed.has(location.id)}
                      flipped={flipped.has(location.id)}
                      hasJournalPage={resolveLocationPage(campaign, location, variant) !== null}
                      wave={waves.get(location.id) ?? NO_WAVE}
                      left={board.leftOf(location)}
                      top={board.topOf(location)}
                      width={cardWidth}
                      height={cardHeight}
                      cardsPdf={cardsPdf}
                      onReveal={reveal}
                      onConceal={conceal}
                      onToggleFlip={toggleFlip}
                      onOpenJournal={openJournal}
                      onChooseVariant={chooseVariant}
                    />
                  )
                })}
              </Box>
            </TransformComponent>
            <MapControls
              onZoomIn={() => zoomBy(BUTTON_ZOOM_FACTOR)}
              onZoomOut={() => zoomBy(1 / BUTTON_ZOOM_FACTOR)}
              onFit={() => fitToView(FIT_OPTIONS)}
              onResetFog={() => setConfirmation({ action: 'cover', open: true })}
              onRevealAll={() => setConfirmation({ action: 'reveal', open: true })}
            />
          </>
        )}
      </TransformWrapper>
      <MapLegend explored={exploredCount} total={locations.length} />
      <Dialog open={confirmation.open} onClose={closeConfirmation}>
        <DialogTitle>{confirmText.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{confirmText.body(campaign.title)}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirmation}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={confirm}>
            {confirmText.action}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
