import { Box, MenuItem, Select, Stack, Typography } from '@mui/material'
import type { ChapterProgress } from '../../hooks/useChapterProgress'
import { HEADING_FONT } from '../../theme'
import { CardDropdown } from './CardDropdown'
import { CardNavigator } from './CardNavigator'
import { ChapterCardView } from './ChapterCardView'

interface ChapterMenuProps {
  progress: ChapterProgress
  inline: boolean
}

export const ChapterMenu = ({ progress, inline }: ChapterMenuProps) => {
  const { chapters, chapter, part, card, canGoNext, canGoPrev, nextChapter, previousChapter } = progress

  return (
    <CardDropdown
      inline={inline}
      ariaLabel={`Open the active chapter card (${chapter.title})`}
      label={
        <>
          Chapter
          <Box component="span" sx={{ ml: 0.75, color: 'secondary.main' }}>
            {chapter.id}
          </Box>
        </>
      }
    >
      <Stack spacing={2}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="h6" component="h2" sx={{ lineHeight: 1.2 }}>
            Active chapter
          </Typography>
          <Select
            size="small"
            value={chapter.id}
            onChange={(event) => progress.selectChapter(event.target.value)}
            MenuProps={{ disablePortal: inline }}
            inputProps={{ 'aria-label': 'Choose the active chapter' }}
            sx={{ minWidth: 150, fontFamily: HEADING_FONT, backgroundColor: 'rgba(255, 250, 238, 0.7)' }}
          >
            {chapters.map((option) => (
              <MenuItem key={option.id} value={option.id} sx={{ fontFamily: HEADING_FONT }}>
                {option.title}
              </MenuItem>
            ))}
          </Select>
        </Stack>
        <ChapterCardView card={card} chapterTitle={chapter.title} />
        <CardNavigator
          label={`${card.label} of ${chapter.cards.length}`}
          canGoPrev={canGoPrev}
          canGoNext={canGoNext}
          prevLabel={previousChapter ? `Back to ${previousChapter.title}` : 'Previous part'}
          nextLabel={nextChapter ? `Start ${nextChapter.title}` : 'Next part'}
          onPrev={progress.goPrev}
          onNext={progress.goNext}
        />
        {part === chapter.cards.length - 1 && nextChapter && (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: -1 }}>
            The next arrow starts {nextChapter.title}.
          </Typography>
        )}
      </Stack>
    </CardDropdown>
  )
}
