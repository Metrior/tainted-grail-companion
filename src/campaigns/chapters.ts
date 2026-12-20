import type { CampaignChapters, Chapter, SecretChapter } from './types'

export const chapterGroup = (chapterId: string) => chapterId.replace(/[A-Za-z]+$/, '')

export const placeholderChapter = (id: string, parts: number): Chapter => ({
  id,
  title: `Chapter ${id}`,
  cards: Array.from({ length: parts }, (_, index) => ({ id: `${id}-${index + 1}`, label: `Part ${index + 1}` })),
})

export const isSecretChapterAvailable = (chapters: CampaignChapters, secret: SecretChapter, activeChapterId: string) => {
  const order = chapters.main.map((chapter) => chapter.id)
  const active = order.indexOf(activeChapterId)
  const unlockIndexes = secret.availableFrom.map((id) => order.indexOf(id)).filter((index) => index >= 0)
  if (active < 0 || unlockIndexes.length === 0) return false
  const hiddenIndex = secret.hiddenFrom ? order.indexOf(secret.hiddenFrom) : -1
  return active >= Math.min(...unlockIndexes) && (hiddenIndex < 0 || active < hiddenIndex)
}

export const neighbourChapter = (
  chapters: CampaignChapters,
  chapterId: string,
  direction: 1 | -1,
  branchChoices: Record<string, string>,
) => {
  const groups: string[] = []
  for (const chapter of chapters.main) {
    const group = chapterGroup(chapter.id)
    if (!groups.includes(group)) groups.push(group)
  }
  const targetGroup = groups[groups.indexOf(chapterGroup(chapterId)) + direction]
  if (targetGroup === undefined) return null
  const options = chapters.main.filter((chapter) => chapterGroup(chapter.id) === targetGroup)
  return options.find((chapter) => chapter.id === branchChoices[targetGroup]) ?? options[0] ?? null
}
