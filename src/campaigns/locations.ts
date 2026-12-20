import type { BookEntry, Campaign, LocationVariant, MapLocation } from './types'

const findEntryPage = (entries: BookEntry[], label: string) =>
  entries.find((entry) => entry.label === label)?.page

export const currentVariantOf = (location: MapLocation, chosenVariantId: string | undefined) =>
  location.variants.find((variant) => variant.id === chosenVariantId) ?? location.variants[0]

export const resolveLocationPage = (campaign: Campaign, location: MapLocation, variant: LocationVariant) => {
  const entries = campaign.journal.sections.locations.entries
  return variant.journalPage ?? findEntryPage(entries, variant.number) ?? findEntryPage(entries, location.id) ?? null
}

export const activeEntryFor = (entries: BookEntry[], page: number) => {
  const exact = entries.find((entry) => entry.page === page)
  if (exact) return exact
  let candidate: BookEntry | null = null
  for (const entry of entries) {
    if (entry.page <= page && (!candidate || entry.page >= candidate.page)) candidate = entry
  }
  return candidate
}
