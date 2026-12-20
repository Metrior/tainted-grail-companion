import { ageOfLegends } from './ageOfLegends'
import { fallOfAvalon } from './fallOfAvalon'
import { kingsOfRuin } from './kingsOfRuin'
import { lastKnight } from './lastKnight'
import { redDeath } from './redDeath'
import type { Campaign, CampaignId } from './types'

export const CAMPAIGNS: Campaign[] = [fallOfAvalon, lastKnight, ageOfLegends, redDeath, kingsOfRuin]

export const findCampaign = (id: string | null | undefined) =>
  CAMPAIGNS.find((campaign) => campaign.id === id) ?? null

export const isCampaignId = (value: unknown): value is CampaignId =>
  CAMPAIGNS.some((campaign) => campaign.id === value)

export { isJournalSectionId, JOURNAL_SECTIONS } from './sections'
