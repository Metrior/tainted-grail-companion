import { useCallback, useEffect, useState, type RefObject } from 'react'

type FullscreenMode = 'off' | 'native' | 'window'

interface PrefixedFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void
}

interface PrefixedFullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}

const prefixedDocument = () => document as PrefixedFullscreenDocument

const currentFullscreenElement = () => document.fullscreenElement ?? prefixedDocument().webkitFullscreenElement ?? null

const requestNativeFullscreen = async (element: PrefixedFullscreenElement) => {
  const request = element.requestFullscreen?.bind(element) ?? element.webkitRequestFullscreen?.bind(element)
  if (!request) return false
  try {
    await request()
    return true
  } catch {
    return false
  }
}

const exitNativeFullscreen = () => {
  const exit = document.exitFullscreen?.bind(document) ?? prefixedDocument().webkitExitFullscreen?.bind(document)
  return Promise.resolve(exit?.()).catch(() => undefined)
}

export const useFullscreen = (ref: RefObject<HTMLElement | null>) => {
  const [mode, setMode] = useState<FullscreenMode>('off')

  useEffect(() => {
    const handleChange = () => {
      const isOurs = currentFullscreenElement() === ref.current
      setMode((current) => (isOurs ? 'native' : current === 'native' ? 'off' : current))
    }
    document.addEventListener('fullscreenchange', handleChange)
    document.addEventListener('webkitfullscreenchange', handleChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleChange)
      document.removeEventListener('webkitfullscreenchange', handleChange)
    }
  }, [ref])

  useEffect(() => {
    if (mode === 'off') return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (mode === 'window') {
        setMode('off')
      } else {
        void exitNativeFullscreen()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mode])

  useEffect(() => {
    const element = ref.current
    return () => {
      if (element && currentFullscreenElement() === element) void exitNativeFullscreen()
    }
  }, [ref])

  const toggle = useCallback(async () => {
    if (mode === 'window') {
      setMode('off')
      return
    }
    if (mode === 'native') {
      await exitNativeFullscreen()
      return
    }
    const element = ref.current
    if (!element) return
    const isNative = await requestNativeFullscreen(element)
    if (!isNative) setMode('window')
  }, [mode, ref])

  return { isFullscreen: mode !== 'off', toggle }
}
