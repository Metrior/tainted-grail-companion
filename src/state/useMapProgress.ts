import { useCallback, useMemo } from 'react'
import type { CampaignId } from '../campaigns/types'
import { useStoredState } from '../hooks/useStoredState'
import { isRecord, isStringArray, isStringRecord } from '../utils/storedValueGuards'

interface MapProgress {
  revealed: string[]
  variants: Record<string, string>
}

const EMPTY_PROGRESS: MapProgress = { revealed: [], variants: {} }

const isMapProgress = (value: unknown): value is MapProgress =>
  isRecord(value) && isStringArray(value.revealed) && isStringRecord(value.variants)

export const useMapProgress = (campaignId: CampaignId) => {
  const [progress, setProgress] = useStoredState<MapProgress>(
    `tainted-grail:map:${campaignId}`,
    EMPTY_PROGRESS,
    isMapProgress,
  )

  const revealed = useMemo(() => new Set(progress.revealed), [progress.revealed])

  const reveal = useCallback(
    (locationId: string) =>
      setProgress((current) =>
        current.revealed.includes(locationId)
          ? current
          : { ...current, revealed: [...current.revealed, locationId] },
      ),
    [setProgress],
  )

  const conceal = useCallback(
    (locationId: string) =>
      setProgress((current) => ({ ...current, revealed: current.revealed.filter((id) => id !== locationId) })),
    [setProgress],
  )

  const chooseVariant = useCallback(
    (locationId: string, variantId: string | null) =>
      setProgress((current) => {
        const variants = { ...current.variants }
        if (variantId === null) {
          delete variants[locationId]
        } else {
          variants[locationId] = variantId
        }
        return { ...current, variants }
      }),
    [setProgress],
  )

  const resetMap = useCallback(() => setProgress(EMPTY_PROGRESS), [setProgress])

  return { revealed, variants: progress.variants, reveal, conceal, chooseVariant, resetMap }
}
