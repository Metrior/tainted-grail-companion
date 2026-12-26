import { useCallback, useMemo } from 'react'
import type { CampaignId } from '../campaigns/types'
import { useStoredState } from '../hooks/useStoredState'
import { isRecord, isStringArray, isStringRecord } from '../utils/storedValueGuards'

interface MapProgress {
  revealed: string[]
  variants: Record<string, string>
  flipped?: string[]
}

const EMPTY_PROGRESS: MapProgress = { revealed: [], variants: {}, flipped: [] }

const isMapProgress = (value: unknown): value is MapProgress =>
  isRecord(value) &&
  isStringArray(value.revealed) &&
  isStringRecord(value.variants) &&
  (value.flipped === undefined || isStringArray(value.flipped))

const without = (ids: string[] | undefined, locationId: string) => (ids ?? []).filter((id) => id !== locationId)

export const useMapProgress = (campaignId: CampaignId) => {
  const [progress, setProgress] = useStoredState<MapProgress>(
    `tainted-grail:map:${campaignId}`,
    EMPTY_PROGRESS,
    isMapProgress,
  )

  const revealed = useMemo(() => new Set(progress.revealed), [progress.revealed])
  const flipped = useMemo(() => new Set(progress.flipped ?? []), [progress.flipped])

  const reveal = useCallback(
    (locationId: string) =>
      setProgress((current) =>
        current.revealed.includes(locationId)
          ? current
          : { ...current, revealed: [...current.revealed, locationId], flipped: without(current.flipped, locationId) },
      ),
    [setProgress],
  )

  const conceal = useCallback(
    (locationId: string) =>
      setProgress((current) => ({ ...current, revealed: without(current.revealed, locationId) })),
    [setProgress],
  )

  const toggleFlip = useCallback(
    (locationId: string) =>
      setProgress((current) => {
        const flippedIds = current.flipped ?? []
        return {
          ...current,
          flipped: flippedIds.includes(locationId) ? without(flippedIds, locationId) : [...flippedIds, locationId],
        }
      }),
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

  return { revealed, flipped, variants: progress.variants, reveal, conceal, toggleFlip, chooseVariant, resetMap }
}
