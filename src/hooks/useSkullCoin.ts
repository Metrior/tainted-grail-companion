import { useCallback } from 'react'
import type { CampaignId } from '../campaigns/types'
import { isFiniteNumber } from '../utils/storedValueGuards'
import { useStoredState } from './useStoredState'

export const COIN_STEP_DEGREES = 45
const STEPS_PER_TURN = 360 / COIN_STEP_DEGREES

export const useSkullCoin = (campaignId: CampaignId) => {
  const [steps, setSteps] = useStoredState(`tainted-grail:coin:${campaignId}`, 0, isFiniteNumber)

  const turnClockwise = useCallback(() => setSteps((current) => current + 1), [setSteps])

  const straighten = useCallback(
    () => setSteps((current) => Math.ceil(current / STEPS_PER_TURN) * STEPS_PER_TURN),
    [setSteps],
  )

  return { steps, isUpright: steps % STEPS_PER_TURN === 0, turnClockwise, straighten }
}
