import type { BookEntry, CampaignId, LocationVariant, MapLocation } from './types'
import { assetUrl } from '../utils/assetUrl'

export const createLocationFactory = (
  campaignId: CampaignId,
  names: Record<string, string>,
  pages: Record<string, number>,
) => {
  const variant = (number: string): LocationVariant => ({
    id: number,
    number,
    name: names[number],
    image: assetUrl(`campaigns/${campaignId}/locations/${number}.jpg`),
    journalPage: pages[number],
  })

  return (number: string, x: number, y: number, alternatives: string[] = []): MapLocation => ({
    id: number,
    x,
    y,
    variants: [variant(number), ...alternatives.map(variant)],
  })
}

export const locationEntries = (pages: Record<string, number>): BookEntry[] =>
  Object.entries(pages)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([label, page]) => ({ label, page }))

export const gridLayout = (
  numbers: string[],
  columns: number,
  alternatives: Record<string, string[]>,
  location: (number: string, x: number, y: number, alternatives?: string[]) => MapLocation,
) => {
  const replaced = new Set(Object.values(alternatives).flat())
  return numbers
    .filter((number) => !replaced.has(number))
    .map((number, index) => location(number, index % columns, Math.floor(index / columns), alternatives[number]))
}
