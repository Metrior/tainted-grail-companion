import { Tab, Tabs } from '@mui/material'
import type { BookEntry } from '../../campaigns/types'
import { PAPER } from '../../theme'

interface EntryTabsProps {
  entries: BookEntry[]
  activeLabel: string | null
  ariaLabel: string
  onSelect: (entry: BookEntry) => void
}

export const EntryTabs = ({ entries, activeLabel, ariaLabel, onSelect }: EntryTabsProps) => (
  <Tabs
    value={activeLabel ?? false}
    variant="scrollable"
    scrollButtons="auto"
    allowScrollButtonsMobile
    aria-label={ariaLabel}
    sx={{
      minHeight: 40,
      borderBottom: `1px solid ${PAPER.edge}`,
      backgroundColor: 'rgba(246, 237, 214, 0.55)',
      '& .MuiTabs-indicator': { height: 2 },
      '& .MuiTabs-scrollButtons.Mui-disabled': { opacity: 0.3 },
    }}
  >
    {entries.map((entry) => (
      <Tab
        key={entry.label}
        value={entry.label}
        label={entry.label}
        onClick={() => onSelect(entry)}
        sx={{ minWidth: 52, minHeight: 40, px: 1.5, py: 0.5, fontSize: '0.98rem' }}
      />
    ))}
  </Tabs>
)
