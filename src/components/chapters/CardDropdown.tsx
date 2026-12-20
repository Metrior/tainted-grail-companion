import { Button, Popover } from '@mui/material'
import { useState, type ReactNode } from 'react'
import { HEADING_FONT, PAPER } from '../../theme'
import { BELOW_ANCHOR, BELOW_TRANSFORM, SIDE_ANCHOR, SIDE_TRANSFORM } from '../popoverPlacement'

interface CardDropdownProps {
  label: ReactNode
  ariaLabel: string
  inline: boolean
  highlighted?: boolean
  children: ReactNode
}

export const CardDropdown = ({ label, ariaLabel, inline, highlighted = false, children }: CardDropdownProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <>
      <Button
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        variant="outlined"
        color={highlighted ? 'secondary' : 'primary'}
        sx={{
          height: 44,
          px: { xs: 1.5, sm: 2 },
          flexShrink: 0,
          whiteSpace: 'nowrap',
          borderRadius: 999,
          fontFamily: HEADING_FONT,
          fontSize: { xs: '0.95rem', sm: '1.05rem' },
          backgroundColor: '#f5ecd5',
          borderColor: highlighted ? PAPER.blood : PAPER.edge,
          boxShadow: '0 2px 6px rgba(46, 26, 12, 0.2)',
          '&:hover': { backgroundColor: '#fbf4e3' },
          ...(highlighted && { animation: 'secret-chapter-glow 2.6s ease-in-out infinite' }),
        }}
      >
        {label}
      </Button>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        disablePortal={inline}
        anchorOrigin={inline ? SIDE_ANCHOR : BELOW_ANCHOR}
        transformOrigin={inline ? SIDE_TRANSFORM : BELOW_TRANSFORM}
        slotProps={{
          paper: { sx: { ...(inline ? { mr: 1 } : { mt: 1 }), p: { xs: 2, sm: 3 }, width: 'min(560px, 94vw)', borderRadius: 3 } },
        }}
      >
        {children}
      </Popover>
    </>
  )
}
