import FilterDramaIcon from '@mui/icons-material/FilterDrama'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import { Chip, Divider, ListItemIcon, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material'
import type { SyntheticEvent } from 'react'
import type { LocationVariant, MapLocation } from '../../campaigns/types'

const stopPropagation = (event: SyntheticEvent) => event.stopPropagation()

interface LocationMenuProps {
  anchorEl: HTMLElement | null
  location: MapLocation
  currentVariant: LocationVariant
  hasJournalPage: boolean
  onClose: () => void
  onOpenJournal: () => void
  onHide: () => void
  onChooseVariant: (variant: LocationVariant) => void
}

export const LocationMenu = ({
  anchorEl,
  location,
  currentVariant,
  hasJournalPage,
  onClose,
  onOpenJournal,
  onHide,
  onChooseVariant,
}: LocationMenuProps) => {
  const original = location.variants[0]
  const alternatives = location.variants.filter((variant) => variant.id !== currentVariant.id)

  const items = [
    <ListSubheader key="title">{`${currentVariant.number} · ${currentVariant.name}`}</ListSubheader>,
    <MenuItem key="journal" onClick={onOpenJournal} disabled={!hasJournalPage}>
      <ListItemIcon>
        <MenuBookIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>Open journal page</ListItemText>
    </MenuItem>,
    <MenuItem key="hide" onClick={onHide}>
      <ListItemIcon>
        <FilterDramaIcon fontSize="small" />
      </ListItemIcon>
      <ListItemText>Hide location</ListItemText>
    </MenuItem>,
  ]

  if (alternatives.length > 0) {
    items.push(
      <Divider key="divider" />,
      <ListSubheader key="replace">Replace with</ListSubheader>,
      ...alternatives.map((variant) => (
        <MenuItem key={variant.id} onClick={() => onChooseVariant(variant)}>
          <ListItemIcon>
            <SwapHorizIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{`${variant.number} · ${variant.name}`}</ListItemText>
          {variant.id === original.id && (
            <Chip label="Original" size="small" color="secondary" variant="outlined" sx={{ ml: 1.5, height: 22 }} />
          )}
        </MenuItem>
      )),
    )
  }

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      onClick={stopPropagation}
      onDoubleClick={stopPropagation}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      {items}
    </Menu>
  )
}
