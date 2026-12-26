import type { BookEntry, CampaignId, LocationVariant, MapLocation } from './types'
import { assetUrl } from '../utils/assetUrl'

type LocationBuilder = (number: string, x: number, y: number, alternatives?: string[]) => MapLocation

export const createLocationFactory = (
  campaignId: CampaignId,
  names: Record<string, string>,
  pages: Record<string, number>,
  numbersWithBacks: ReadonlySet<string> = new Set(),
): LocationBuilder => {
  const locationFile = (fileName: string) => assetUrl(`campaigns/${campaignId}/locations/${fileName}`)

  const variant = (number: string): LocationVariant => ({
    id: number,
    number,
    name: names[number],
    image: locationFile(`${number}.jpg`),
    backImage: numbersWithBacks.has(number) ? locationFile(`${number}-back.jpg`) : undefined,
    journalPage: pages[number],
  })

  return (number, x, y, alternatives = []) => ({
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
  location: LocationBuilder,
) => {
  const replaced = new Set(Object.values(alternatives).flat())
  return numbers
    .filter((number) => !replaced.has(number))
    .map((number, index) => location(number, index % columns, Math.floor(index / columns), alternatives[number]))
}

export const placedLayout = (
  positions: Record<string, readonly [number, number]>,
  alternatives: Record<string, string[]>,
  location: LocationBuilder,
) => Object.entries(positions).map(([number, [x, y]]) => location(number, x, y, alternatives[number]))
