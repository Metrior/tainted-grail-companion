import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { IconButton, Stack, Typography } from '@mui/material'
import { HEADING_FONT } from '../../theme'

interface CardNavigatorProps {
  label: string
  canGoPrev: boolean
  canGoNext: boolean
  prevLabel: string
  nextLabel: string
  onPrev: () => void
  onNext: () => void
}

export const CardNavigator = ({ label, canGoPrev, canGoNext, prevLabel, nextLabel, onPrev, onNext }: CardNavigatorProps) => (
  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
    <IconButton color="primary" onClick={onPrev} disabled={!canGoPrev} aria-label={prevLabel} title={prevLabel}>
      <NavigateBeforeIcon />
    </IconButton>
    <Typography sx={{ fontFamily: HEADING_FONT, fontSize: '1.05rem', textAlign: 'center', flex: 1, minWidth: 0 }}>
      {label}
    </Typography>
    <IconButton color="primary" onClick={onNext} disabled={!canGoNext} aria-label={nextLabel} title={nextLabel}>
      <NavigateNextIcon />
    </IconButton>
  </Stack>
)
