import { useContext } from 'react'
import { CampaignContext } from './campaignContext'

export const useCampaign = () => {
  const context = useContext(CampaignContext)
  if (!context) throw new Error('useCampaign must be used inside CampaignProvider')
  return context
}

export const useActiveCampaign = () => {
  const { campaign } = useCampaign()
  if (!campaign) throw new Error('useActiveCampaign requires a selected campaign')
  return campaign
}
