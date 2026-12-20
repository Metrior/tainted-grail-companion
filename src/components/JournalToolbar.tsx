import { Stack } from '@mui/material'
import type { ChapterProgress } from '../hooks/useChapterProgress'
import { ChapterMenu } from './chapters/ChapterMenu'
import { SecretChapterMenu } from './chapters/SecretChapterMenu'
import { SkullCoinMenu } from './SkullCoinMenu'

interface JournalToolbarProps {
  chapterProgress: ChapterProgress | null
  coin: {
    steps: number
    isUpright: boolean
    onTurn: () => void
    onStraighten: () => void
  }
  inline?: boolean
}

export const JournalToolbar = ({ chapterProgress, coin, inline = false }: JournalToolbarProps) => {
  const secretChapter = chapterProgress && chapterProgress.secrets.length > 0 && (
    <SecretChapterMenu key="secret" progress={chapterProgress} inline={inline} />
  )
  const chapter = chapterProgress && <ChapterMenu key="chapter" progress={chapterProgress} inline={inline} />
  const skullCoin = <SkullCoinMenu key="coin" {...coin} inline={inline} />

  return (
    <Stack
      direction={inline ? 'column' : 'row'}
      spacing={1}
      sx={{ alignItems: inline ? 'flex-end' : 'center', flexShrink: 0 }}
    >
      {inline ? [skullCoin, chapter, secretChapter] : [secretChapter, chapter, skullCoin]}
    </Stack>
  )
}
