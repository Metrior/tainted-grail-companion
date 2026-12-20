import { useCallback, useEffect, useState, type SetStateAction } from 'react'

export type StoredValueGuard<T> = (value: unknown) => value is T

const readStored = <T>(key: string, fallback: T, isValid?: StoredValueGuard<T>): T => {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (isValid) return isValid(parsed) ? parsed : fallback
    return parsed as T
  } catch {
    return fallback
  }
}

const writeStored = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const useStoredState = <T>(key: string, fallback: T, isValid?: StoredValueGuard<T>) => {
  const [state, setState] = useState(() => ({ key, value: readStored(key, fallback, isValid) }))

  if (state.key !== key) {
    setState({ key, value: readStored(key, fallback, isValid) })
  }

  useEffect(() => {
    writeStored(state.key, state.value)
  }, [state])

  const setValue = useCallback((next: SetStateAction<T>) => {
    setState((current) => ({
      key: current.key,
      value: next instanceof Function ? next(current.value) : next,
    }))
  }, [])

  return [state.key === key ? state.value : readStored(key, fallback, isValid), setValue] as const
}
