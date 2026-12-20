import FirstPageIcon from '@mui/icons-material/FirstPage'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import LastPageIcon from '@mui/icons-material/LastPage'
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { Box, Divider, IconButton, InputBase, Paper, Tooltip, Typography } from '@mui/material'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { HEADING_FONT, PAPER } from '../../theme'

interface ControlButtonProps {
  title: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

const ControlButton = ({ title, disabled, onClick, children }: ControlButtonProps) => (
  <Tooltip title={title} arrow slotProps={{ popper: { disablePortal: true } }}>
    <span>
      <IconButton onClick={onClick} disabled={disabled} color="primary" aria-label={title}>
        {children}
      </IconButton>
    </span>
  </Tooltip>
)

interface JumpFieldProps {
  numPages: number
  onJump: (page: number) => void
}

const JumpField = ({ numPages, onJump }: JumpFieldProps) => {
  const [value, setValue] = useState('')

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    const page = Number(value)
    if (Number.isFinite(page) && page >= 1) {
      onJump(Math.min(page, numPages))
      setValue('')
      event.currentTarget.blur()
    }
  }

  return (
    <InputBase
      value={value}
      onChange={(event) => setValue(event.target.value.replace(/\D/g, ''))}
      onKeyDown={handleKeyDown}
      placeholder="Go to…"
      inputProps={{ inputMode: 'numeric', 'aria-label': 'Go to page' }}
      sx={{
        width: 84,
        px: 1.5,
        fontFamily: HEADING_FONT,
        borderRadius: 999,
        backgroundColor: 'rgba(255, 250, 238, 0.6)',
        border: `1px solid ${PAPER.edge}`,
        '& input::placeholder': { color: PAPER.inkSoft, opacity: 0.8 },
      }}
    />
  )
}

interface BookControlsProps {
  label: string
  numPages: number
  canPrev: boolean
  canNext: boolean
  onFirst: () => void
  onPrev: () => void
  onNext: () => void
  onLast: () => void
  onJump: (page: number) => void
  isFullscreen: boolean
  onToggleFullscreen: () => void
}

export const BookControls = ({
  label,
  numPages,
  canPrev,
  canNext,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onJump,
  isFullscreen,
  onToggleFullscreen,
}: BookControlsProps) => (
  <Paper
    elevation={3}
    sx={{
      alignSelf: 'center',
      my: 1.5,
      px: 1,
      py: 0.5,
      display: 'flex',
      alignItems: 'center',
      gap: 0.5,
      borderRadius: 999,
    }}
  >
    <ControlButton title="First page" disabled={!canPrev} onClick={onFirst}>
      <FirstPageIcon />
    </ControlButton>
    <ControlButton title="Previous page (←)" disabled={!canPrev} onClick={onPrev}>
      <NavigateBeforeIcon />
    </ControlButton>
    <Typography sx={{ minWidth: { xs: 110, sm: 150 }, textAlign: 'center', fontFamily: HEADING_FONT, whiteSpace: 'nowrap' }}>
      {label}
      <Box component="span" sx={{ color: 'text.secondary' }}>
        {` of ${numPages}`}
      </Box>
    </Typography>
    <ControlButton title="Next page (→)" disabled={!canNext} onClick={onNext}>
      <NavigateNextIcon />
    </ControlButton>
    <ControlButton title="Last page" disabled={!canNext} onClick={onLast}>
      <LastPageIcon />
    </ControlButton>
    <Divider orientation="vertical" flexItem sx={{ mx: 0.5, display: { xs: 'none', sm: 'block' } }} />
    <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
      <JumpField numPages={numPages} onJump={onJump} />
    </Box>
    <ControlButton
      title={isFullscreen ? 'Exit full screen (Esc)' : 'Read in full screen'}
      disabled={false}
      onClick={onToggleFullscreen}
    >
      {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
    </ControlButton>
  </Paper>
)
