import { JOURNAL_SECTIONS } from './sections'
import type { BookEntry, CampaignJournal, JournalSectionId, VerseRange } from './types'

export const sectionAtPage = (journal: CampaignJournal, page: number): JournalSectionId => {
  const extra = JOURNAL_SECTIONS.find(({ id }) =>
    journal.sections[id].extraRanges?.some((range) => range.from <= page && page <= range.to),
  )
  if (extra) return extra.id
  let current: JournalSectionId = JOURNAL_SECTIONS[0].id
  for (const section of JOURNAL_SECTIONS) {
    if (journal.sections[section.id].startPage <= page) current = section.id
  }
  return current
}

export const verseRangeEntries = (ranges: VerseRange[]): BookEntry[] =>
  ranges.map((range) => ({
    label: range.from === range.to ? String(range.from) : `${range.from}–${range.to}`,
    page: range.page,
  }))

export const findSecretVersePage = (journal: CampaignJournal, verse: number) => {
  let page: number | null = null
  for (const range of journal.secretVerses) {
    if (range.from <= verse) page = range.page
  }
  return page
}
