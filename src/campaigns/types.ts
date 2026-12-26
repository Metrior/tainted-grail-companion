export type CampaignId =
  | 'fall-of-avalon'
  | 'last-knight'
  | 'age-of-legends'
  | 'red-death'
  | 'kings-of-ruin'

export type JournalSectionId = 'rules' | 'locations' | 'bos'

export interface BookEntry {
  label: string
  page: number
}

export interface BookSource {
  file: string
  startPage: number
  entries: BookEntry[]
}

export interface PageRange {
  from: number
  to: number
}

export interface JournalSection {
  startPage: number
  entries: BookEntry[]
  extraRanges?: PageRange[]
}

export interface VerseRange {
  from: number
  to: number
  page: number
}

export interface CampaignJournal {
  file: string
  sections: Record<JournalSectionId, JournalSection>
  secretVerses: VerseRange[]
}

export interface LocationVariant {
  id: string
  number: string
  name: string
  image?: string
  backImage?: string
  cardPage?: number
  journalPage?: number
}

export interface MapLocation {
  id: string
  x: number
  y: number
  variants: LocationVariant[]
}

export interface CampaignMap {
  cardWidth: number
  cardHeight: number
  cardsFile?: string
  locations: MapLocation[]
}

export interface ChapterCard {
  id: string
  label: string
  shortLabel?: string
  image?: string
}

export interface Chapter {
  id: string
  title: string
  cards: ChapterCard[]
}

export interface SecretChapter {
  id: string
  title: string
  cards: ChapterCard[]
  availableFrom: string[]
  hiddenFrom?: string
}

export interface CampaignChapters {
  main: Chapter[]
  secret: SecretChapter[]
}

export interface Campaign {
  id: CampaignId
  order: number
  title: string
  kind: string
  description: string
  cover: string
  accent: string
  journal: CampaignJournal
  characters: BookSource
  map: CampaignMap
  chapters?: CampaignChapters
}
