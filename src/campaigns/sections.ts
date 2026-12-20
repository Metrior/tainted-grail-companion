import type { JournalSectionId } from './types'

export const JOURNAL_SECTIONS: { id: JournalSectionId; label: string }[] = [
  { id: 'rules', label: 'Rules' },
  { id: 'locations', label: 'Locations' },
  { id: 'bos', label: 'Book of Secrets' },
]

export const isJournalSectionId = (value: unknown): value is JournalSectionId =>
  JOURNAL_SECTIONS.some((section) => section.id === value)
