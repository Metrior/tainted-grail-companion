import { Paper } from '@mui/material'
import type { ReactNode } from 'react'
import { PAPER } from '../../theme'

interface BookHeaderProps {
  children: ReactNode
}

export const BookHeader = ({ children }: BookHeaderProps) => (
  <Paper
    square
    elevation={0}
    sx={{
      border: 0,
      borderBottom: `1px solid ${PAPER.edge}`,
      boxShadow: '0 4px 14px rgba(46, 26, 12, 0.12)',
      position: 'relative',
      zIndex: 2,
    }}
  >
    {children}
  </Paper>
)
