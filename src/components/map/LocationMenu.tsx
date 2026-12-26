import FlipIcon from '@mui/icons-material/Flip'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { Chip, Divider, ListItemIcon, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material'
import type { SyntheticEvent } from 'react'
import type { LocationVariant, MapLocation } from '../../campaigns/types'

const stopPropagation = (event: SyntheticEvent) => event.stopPropagation()

export type MenuAnchor = { kind: 'context'; top: number; left: number } | { kind: 'replace'; element: HTMLElement }

interface LocationMenuProps {
  anchor: MenuAnchor | null
  open: boolean
  location: MapLocation
  currentVariant: LocationVariant
  hasJournalPage: boolean
  flipped: boolean
  onClose: () => void
  onOpenJournal: () => void
  onFlip: () => void
  onHide: () => void
  onChooseVariant: (variant: LocationVariant) => void
}

const placementFor = (anchor: MenuAnchor | null) =>
  anchor?.kind === 'replace'
    ? {
        anchorEl: anchor.element,
        anchorOrigin: { vertical: 'bottom', horizontal: 'right' } as const,
        transformOrigin: { vertical: 'top', horizontal: 'right' } as const,
      }
    : {
        anchorReference: 'anchorPosition' as const,
        anchorPosition: anchor ? { top: anchor.top, left: anchor.left } : undefined,
      }

export const LocationMenu = ({
  anchor,
  open,
  location,
  currentVariant,
  hasJournalPage,
  flipped,
  onClose,
  onOpenJournal,
  onFlip,
  onHide,
  onChooseVariant,
}: LocationMenuProps) => {
  const original = location.variants[0]
  const alternatives = location.variants.filter((variant) => variant.id !== currentVariant.id)
  const currentLabel = `${currentVariant.number} · ${currentVariant.name}`

  const replacementItems = alternatives.map((variant) => (
    <MenuItem key={variant.id} onClick={() => onChooseVariant(variant)}>
      <ListItemIcon>
        <SwapHorizIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>{`${variant.number} · ${variant.name}`}</ListItemText>
      {variant.id === original.id && (
        <Chip label="Original" size="small" color="secondary" variant="outlined" sx={{ ml: 1.5, height: 22 }} />
      )}
    </MenuItem>
  ))

  const replaceMenuItems = [
    <ListSubheader key="replace">{`Replace ${currentLabel} with`}</ListSubheader>,
    ...replacementItems,
  ]

  const contextMenuItems = [
    <ListSubheader key="title">{currentLabel}</ListSubheader>,
    <MenuItem key="journal" onClick={onOpenJournal} disabled={!hasJournalPage}>
      <ListItemIcon>
        <MenuBookIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>Open journal page</ListItemText>
    </MenuItem>,
    <MenuItem key="flip" onClick={onFlip}>
      <ListItemIcon>
        <FlipIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>{flipped ? 'Turn to the front' : 'Flip card'}</ListItemText>
    </MenuItem>,
    <MenuItem key="hide" onClick={onHide}>
      <ListItemIcon>
        <VisibilityOffIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>Hide location</ListItemText>
    </MenuItem>,
    ...(alternatives.length > 0
      ? [<Divider key="divider" />, <ListSubheader key="replace">Replace with</ListSubheader>, ...replacementItems]
      : []),
  ]

  return (
    <Menu
      {...placementFor(anchor)}
      open={open && anchor !== null}
      onClose={onClose}
      onClick={stopPropagation}
      onDoubleClick={stopPropagation}
      onContextMenu={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {anchor?.kind === 'replace' ? replaceMenuItems : contextMenuItems}
    </Menu>
  )
}
