import FilterDramaIcon from '@mui/icons-material/FilterDrama'
import FitScreenIcon from '@mui/icons-material/FitScreen'
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ZoomOutIcon from '@mui/icons-material/ZoomOut'
import { Divider, IconButton, Paper, Tooltip } from '@mui/material'
import type { ReactNode } from 'react'

interface ControlProps {
  title: string
  onClick: () => void
  children: ReactNode
}

const Control = ({ title, onClick, children }: ControlProps) => (
  <Tooltip title={title} placement="left" arrow>
    <IconButton onClick={onClick} color="primary" aria-label={title}>
      {children}
    </IconButton>
  </Tooltip>
)

interface MapControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onResetFog: () => void
  onRevealAll: () => void
}

export const MapControls = ({ onZoomIn, onZoomOut, onFit, onResetFog, onRevealAll }: MapControlsProps) => (
  <Paper
    elevation={6}
    sx={{
      position: 'absolute',
      right: { xs: 12, md: 20 },
      bottom: { xs: 12, md: 20 },
      display: 'flex',
      flexDirection: 'column',
      p: 0.5,
      borderRadius: 3,
      zIndex: 5,
    }}
  >
    <Control title="Zoom in" onClick={onZoomIn}>
      <ZoomInIcon />
    </Control>
    <Control title="Zoom out" onClick={onZoomOut}>
      <ZoomOutIcon />
    </Control>
    <Control title="Show the whole map" onClick={onFit}>
      <FitScreenIcon />
    </Control>
    <Divider sx={{ my: 0.5 }} />
    <Control title="Cover the whole map in fog" onClick={onResetFog}>
      <FilterDramaIcon />
    </Control>
    <Control title="Clear the fog from the whole map" onClick={onRevealAll}>
      <WbSunnyOutlinedIcon />
    </Control>
  </Paper>
)
