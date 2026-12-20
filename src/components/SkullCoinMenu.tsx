import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { Box, IconButton, Popover, Stack, Tooltip, Typography } from '@mui/material'
import { useState } from 'react'
import { COIN_STEP_DEGREES } from '../hooks/useSkullCoin'
import { PAPER } from '../theme'
import { BELOW_ANCHOR, BELOW_TRANSFORM, SIDE_ANCHOR, SIDE_TRANSFORM } from './popoverPlacement'
import { assetUrl } from '../utils/assetUrl'

const COIN_IMAGE = assetUrl('images/skull-coin.jpg')
const COIN_ICON = assetUrl('images/skull-coin-icon.png')
const COIN_BUTTON_BACKGROUND = '#f5ecd5'
const COIN_BUTTON_HOVER = '#fbf4e3'

interface SkullCoinMenuProps {
  steps: number
  isUpright: boolean
  onTurn: () => void
  onStraighten: () => void
  inline?: boolean
}

export const SkullCoinMenu = ({ steps, isUpright, onTurn, onStraighten, inline = false }: SkullCoinMenuProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const tooltipSlotProps = { popper: { disablePortal: inline } }
  const rotation = `rotate(${steps * COIN_STEP_DEGREES}deg)`

  return (
    <>
      <IconButton
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Open skull coin"
        aria-haspopup="dialog"
        sx={{
          p: 0.5,
          border: `1px solid ${PAPER.edge}`,
          backgroundColor: COIN_BUTTON_BACKGROUND,
          boxShadow: '0 2px 6px rgba(46, 26, 12, 0.2)',
          '&:hover': { backgroundColor: COIN_BUTTON_HOVER },
        }}
      >
        <Box
          component="img"
          src={COIN_ICON}
          alt=""
          draggable={false}
          sx={{ display: 'block', width: 34, height: 34, transform: rotation, transition: 'transform 0.5s ease' }}
        />
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        disablePortal={inline}
        anchorOrigin={inline ? SIDE_ANCHOR : BELOW_ANCHOR}
        transformOrigin={inline ? SIDE_TRANSFORM : BELOW_TRANSFORM}
        slotProps={{ paper: { sx: { ...(inline ? { mr: 1 } : { mt: 1 }), p: 3, width: 300, borderRadius: 3 } } }}
      >
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <Stack direction="row" sx={{ alignSelf: 'stretch', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="h2" sx={{ lineHeight: 1.2 }}>
              Skull coin
            </Typography>
            <Tooltip title="Turn back upright" arrow slotProps={tooltipSlotProps}>
              <span>
                <IconButton
                  size="small"
                  color="primary"
                  onClick={onStraighten}
                  disabled={isUpright}
                  aria-label="Turn the coin back upright"
                >
                  <RestartAltIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
          <Box
            component="button"
            type="button"
            onClick={onTurn}
            aria-label="Turn the coin 45 degrees clockwise"
            sx={{
              p: 0,
              border: 0,
              background: 'none',
              cursor: 'pointer',
              borderRadius: '50%',
              '&:focus-visible': { outline: `3px solid ${PAPER.gold}`, outlineOffset: 4 },
            }}
          >
            <Box
              component="img"
              src={COIN_IMAGE}
              alt="Tainted Grail skull coin"
              draggable={false}
              sx={{
                display: 'block',
                width: 210,
                height: 210,
                transform: rotation,
                transition: 'transform 0.75s cubic-bezier(0.3, 1.35, 0.5, 1)',
                mixBlendMode: 'multiply',
                userSelect: 'none',
              }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Click the coin to turn it 45° clockwise.
          </Typography>
        </Stack>
      </Popover>
    </>
  )
}
