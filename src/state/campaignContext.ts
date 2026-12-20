import { createContext } from 'react'
import type { Campaign, CampaignId } from '../campaigns/types'

export interface CampaignContextValue {
  campaign: Campaign | null
  selectCampaign: (id: CampaignId) => void
}

export const CampaignContext = createContext<CampaignContextValue | null>(null)
