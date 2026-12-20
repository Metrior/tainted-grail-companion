import { useCallback, useMemo } from 'react'
import { chapterGroup, isSecretChapterAvailable, neighbourChapter } from '../campaigns/chapters'
import type { Campaign, CampaignChapters, Chapter } from '../campaigns/types'
import { isFiniteNumber, isRecord, isStringRecord } from '../utils/storedValueGuards'
import { useStoredState } from './useStoredState'

interface StoredChapterProgress {
  chapterId: string
  part: number
  branchChoices: Record<string, string>
  secretCards: Record<string, number>
}

const isStoredChapterProgress = (value: unknown): value is StoredChapterProgress =>
  isRecord(value) &&
  typeof value.chapterId === 'string' &&
  isFiniteNumber(value.part) &&
  isStringRecord(value.branchChoices) &&
  isRecord(value.secretCards) &&
  Object.values(value.secretCards).every(isFiniteNumber)

const EMPTY_CHAPTERS: CampaignChapters = { main: [], secret: [] }

const clampIndex = (index: number, length: number) => Math.min(Math.max(0, Math.round(index)), Math.max(0, length - 1))

const findChapter = (chapters: CampaignChapters, chapterId: string): Chapter | undefined =>
  chapters.main.find((chapter) => chapter.id === chapterId) ?? chapters.main[0]

export const useChapterProgress = (campaign: Campaign) => {
  const chapters = campaign.chapters ?? EMPTY_CHAPTERS
  const firstChapterId = chapters.main[0]?.id ?? ''
  const [progress, setProgress] = useStoredState<StoredChapterProgress>(
    `tainted-grail:chapters:${campaign.id}`,
    { chapterId: firstChapterId, part: 0, branchChoices: {}, secretCards: {} },
    isStoredChapterProgress,
  )

  const selectChapter = useCallback(
    (chapterId: string) =>
      setProgress((current) => ({
        ...current,
        chapterId,
        part: 0,
        branchChoices: { ...current.branchChoices, [chapterGroup(chapterId)]: chapterId },
      })),
    [setProgress],
  )

  const step = useCallback(
    (direction: 1 | -1) =>
      setProgress((current) => {
        const chapter = findChapter(chapters, current.chapterId)
        if (!chapter) return current
        const part = clampIndex(current.part, chapter.cards.length) + direction
        if (part >= 0 && part < chapter.cards.length) return { ...current, chapterId: chapter.id, part }
        const neighbour = neighbourChapter(chapters, chapter.id, direction, current.branchChoices)
        if (!neighbour) return current
        return { ...current, chapterId: neighbour.id, part: direction === 1 ? 0 : neighbour.cards.length - 1 }
      }),
    [chapters, setProgress],
  )

  const goNext = useCallback(() => step(1), [step])
  const goPrev = useCallback(() => step(-1), [step])

  const showSecretCard = useCallback(
    (secretId: string, index: number) =>
      setProgress((current) => ({ ...current, secretCards: { ...current.secretCards, [secretId]: index } })),
    [setProgress],
  )

  return useMemo(() => {
    const chapter = findChapter(chapters, progress.chapterId)
    if (!chapter || chapter.cards.length === 0) return null
    const part = clampIndex(progress.part, chapter.cards.length)
    const isLastPart = part === chapter.cards.length - 1
    const isFirstPart = part === 0
    const nextChapter = isLastPart ? neighbourChapter(chapters, chapter.id, 1, progress.branchChoices) : null
    const previousChapter = isFirstPart ? neighbourChapter(chapters, chapter.id, -1, progress.branchChoices) : null
    const secrets = chapters.secret
      .filter((secret) => isSecretChapterAvailable(chapters, secret, chapter.id))
      .map((secret) => ({ chapter: secret, cardIndex: clampIndex(progress.secretCards[secret.id] ?? 0, secret.cards.length) }))

    return {
      chapters: chapters.main,
      chapter,
      part,
      card: chapter.cards[part],
      canGoNext: !isLastPart || nextChapter !== null,
      canGoPrev: !isFirstPart || previousChapter !== null,
      nextChapter,
      previousChapter,
      secrets,
      selectChapter,
      goNext,
      goPrev,
      showSecretCard,
    }
  }, [chapters, progress, selectChapter, goNext, goPrev, showSecretCard])
}

export type ChapterProgress = NonNullable<ReturnType<typeof useChapterProgress>>
