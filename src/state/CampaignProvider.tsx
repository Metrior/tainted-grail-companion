import { useCallback, useMemo, type ReactNode } from 'react'
import { findCampaign, isCampaignId } from '../campaigns'
import type { CampaignId } from '../campaigns/types'
import { useStoredState } from '../hooks/useStoredState'
import { CampaignContext } from './campaignContext'

const isStoredCampaignId = (value: unknown): value is CampaignId | null => value === null || isCampaignId(value)

export const CampaignProvider = ({ children }: { children: ReactNode }) => {
  const [campaignId, setCampaignId] = useStoredState<CampaignId | null>(
    'tainted-grail:active-campaign',
    null,
    isStoredCampaignId,
  )
  const campaign = findCampaign(campaignId)
  const selectCampaign = useCallback((id: CampaignId) => setCampaignId(id), [setCampaignId])
  const value = useMemo(() => ({ campaign, selectCampaign }), [campaign, selectCampaign])

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>
}
