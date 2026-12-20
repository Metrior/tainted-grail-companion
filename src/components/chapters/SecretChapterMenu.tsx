import { Stack, Tab, Tabs, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useState } from 'react'
import type { ChapterProgress } from '../../hooks/useChapterProgress'
import { HEADING_FONT } from '../../theme'
import { CardDropdown } from './CardDropdown'
import { CardNavigator } from './CardNavigator'
import { ChapterCardView } from './ChapterCardView'

interface SecretChapterMenuProps {
  progress: ChapterProgress
  inline: boolean
}

export const SecretChapterMenu = ({ progress, inline }: SecretChapterMenuProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { secrets } = progress
  const selected = secrets.find((secret) => secret.chapter.id === selectedId) ?? secrets[0]
  if (!selected) return null

  const { chapter, cardIndex } = selected
  const card = chapter.cards[cardIndex]
  const showCard = (index: number) => progress.showSecretCard(chapter.id, index)

  return (
    <CardDropdown inline={inline} highlighted ariaLabel="Open the secret chapter" label="Secret chapter">
      <Stack spacing={2}>
        {secrets.length > 1 && (
          <Tabs
            value={chapter.id}
            onChange={(_, value: string) => setSelectedId(value)}
            variant="scrollable"
            aria-label="Secret chapters"
          >
            {secrets.map((secret) => (
              <Tab key={secret.chapter.id} value={secret.chapter.id} label={secret.chapter.title} />
            ))}
          </Tabs>
        )}
        <Typography variant="h6" component="h2" sx={{ lineHeight: 1.2 }}>
          {chapter.title}
        </Typography>
        <ChapterCardView card={card} chapterTitle={chapter.title} />
        <ToggleButtonGroup
          exclusive
          size="small"
          value={cardIndex}
          onChange={(_, value: number | null) => value !== null && showCard(value)}
          aria-label={`${chapter.title} cards`}
          sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {chapter.cards.map((option, index) => (
            <ToggleButton
              key={option.id}
              value={index}
              aria-label={option.label}
              sx={{ fontFamily: HEADING_FONT, minWidth: 40, px: 1.25, py: 0.25 }}
            >
              {option.shortLabel ?? index + 1}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <CardNavigator
          label={card.label}
          canGoPrev={cardIndex > 0}
          canGoNext={cardIndex < chapter.cards.length - 1}
          prevLabel="Previous card"
          nextLabel="Next card"
          onPrev={() => showCard(cardIndex - 1)}
          onNext={() => showCard(cardIndex + 1)}
        />
      </Stack>
    </CardDropdown>
  )
}
