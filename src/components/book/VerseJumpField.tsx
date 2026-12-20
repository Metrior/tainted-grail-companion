import { InputBase, Tooltip } from '@mui/material'
import { useState, type KeyboardEvent } from 'react'
import { HEADING_FONT, PAPER } from '../../theme'

interface VerseJumpFieldProps {
  findPage: (verse: number) => number | null
  onJump: (page: number) => void
}

export const VerseJumpField = ({ findPage, onJump }: VerseJumpFieldProps) => {
  const [value, setValue] = useState('')
  const [isMissing, setIsMissing] = useState(false)

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    const page = findPage(Number(value))
    if (page === null) {
      setIsMissing(true)
      return
    }
    onJump(page)
    setValue('')
    event.currentTarget.blur()
  }

  return (
    <Tooltip title={isMissing ? 'There is no such verse in the Book of Secrets' : 'Type a verse number and press Enter'} arrow>
      <InputBase
        value={value}
        onChange={(event) => {
          setValue(event.target.value.replace(/\D/g, ''))
          setIsMissing(false)
        }}
        onKeyDown={handleKeyDown}
        placeholder="Verse…"
        inputProps={{ inputMode: 'numeric', 'aria-label': 'Go to verse in the Book of Secrets' }}
        sx={{
          width: 96,
          mx: 1.5,
          px: 1.5,
          flexShrink: 0,
          fontFamily: HEADING_FONT,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 250, 238, 0.7)',
          border: `1px solid ${isMissing ? PAPER.blood : PAPER.edge}`,
          '& input::placeholder': { color: PAPER.inkSoft, opacity: 0.8 },
        }}
      />
    </Tooltip>
  )
}
