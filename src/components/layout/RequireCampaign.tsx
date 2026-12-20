import { Fragment } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useCampaign } from '../../state/useCampaign'

export interface BlockedNavigationState {
  blockedFrom: string
}

export const RequireCampaign = () => {
  const { campaign } = useCampaign()
  const location = useLocation()

  if (!campaign) {
    const state: BlockedNavigationState = { blockedFrom: location.pathname }
    return <Navigate to="/" replace state={state} />
  }

  return (
    <Fragment key={campaign.id}>
      <Outlet />
    </Fragment>
  )
}
