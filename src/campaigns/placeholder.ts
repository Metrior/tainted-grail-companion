import { MAP_CARD_HEIGHT, MAP_CARD_WIDTH } from './mapCards'
import type { BookEntry, BookSource, Campaign, CampaignId, CampaignMap, MapLocation } from './types'
import { assetUrl } from '../utils/assetUrl'

const LOCATIONS_FIRST_PAGE = 3
const CHARACTER_PAGES = 4

export const campaignFile = (id: CampaignId, fileName: string) => assetUrl(`campaigns/${id}/${fileName}`)

export const buildPlaceholderMap = (
  firstNumber: number,
  layout: string[],
  alternatives: Record<number, string[]>,
): CampaignMap => {
  const locations: MapLocation[] = []
  let number = firstNumber
  layout.forEach((row, y) => {
    Array.from(row).forEach((cell, x) => {
      if (cell !== '#') return
      const id = String(number)
      const extraVersions = alternatives[number] ?? []
      locations.push({
        id,
        x,
        y,
        variants: [
          { id, number: id, name: `Location ${id}` },
          ...extraVersions.map((suffix) => ({
            id: `${id}-${suffix}`,
            number: `${id}${suffix}`,
            name: `Location ${id}${suffix}`,
          })),
        ],
      })
      number += 1
    })
  })
  return { cardWidth: MAP_CARD_WIDTH, cardHeight: MAP_CARD_HEIGHT, locations }
}

const numberedEntries = (labels: string[], firstPage: number, pagesPerEntry: number): BookEntry[] =>
  labels.map((label, index) => ({ label, page: firstPage + index * pagesPerEntry }))

export const placeholderCharacters = (id: CampaignId, count: number): BookSource => ({
  file: campaignFile(id, 'characters.pdf'),
  startPage: 1,
  entries: numberedEntries(
    Array.from({ length: count }, (_, index) => `Character ${index + 1}`),
    2,
    CHARACTER_PAGES,
  ),
})

interface PlaceholderCampaignOptions {
  id: CampaignId
  order: number
  title: string
  kind: string
  description: string
  cover: string
  accent: string
  firstLocationNumber: number
  layout: string[]
  alternatives: Record<number, string[]>
  secretsCount: number
  charactersCount: number
}

export const buildPlaceholderCampaign = ({
  id,
  order,
  title,
  kind,
  description,
  cover,
  accent,
  firstLocationNumber,
  layout,
  alternatives,
  secretsCount,
  charactersCount,
}: PlaceholderCampaignOptions): Campaign => {
  const map = buildPlaceholderMap(firstLocationNumber, layout, alternatives)
  const locationNumbers = map.locations.map((location) => location.id)
  const secretNumbers = Array.from({ length: secretsCount }, (_, index) => String(index + 1))
  const secretsFirstPage = LOCATIONS_FIRST_PAGE + locationNumbers.length

  return {
    id,
    order,
    title,
    kind,
    description,
    cover,
    accent,
    journal: {
      file: campaignFile(id, 'journal.pdf'),
      sections: {
        rules: { startPage: 1, entries: [] },
        locations: {
          startPage: LOCATIONS_FIRST_PAGE,
          entries: numberedEntries(locationNumbers, LOCATIONS_FIRST_PAGE, 1),
        },
        bos: {
          startPage: secretsFirstPage,
          entries: numberedEntries(secretNumbers, secretsFirstPage, 1),
        },
      },
      secretVerses: secretNumbers.map((label, index) => ({
        from: Number(label),
        to: Number(label),
        page: secretsFirstPage + index,
      })),
    },
    characters: placeholderCharacters(id, charactersCount),
    map,
  }
}
