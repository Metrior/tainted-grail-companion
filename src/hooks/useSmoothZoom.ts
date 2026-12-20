import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch'

const WHEEL_SENSITIVITY = 0.0012
const PINCH_SENSITIVITY = 0.01
const MAX_WHEEL_DELTA = 120
const LINE_HEIGHT_PX = 16
const EASING_PER_FRAME = 0.14
const SETTLE_RATIO = 0.0008

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const wheelPixels = (event: WheelEvent, pageHeight: number) => {
  const pixels =
    event.deltaMode === WheelEvent.DOM_DELTA_LINE
      ? event.deltaY * LINE_HEIGHT_PX
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? event.deltaY * pageHeight
        : event.deltaY
  return clamp(pixels, -MAX_WHEEL_DELTA, MAX_WHEEL_DELTA)
}

interface ZoomMotion {
  target: number
  anchorX: number
  anchorY: number
  frame: number
}

export const useSmoothZoom = (
  containerRef: RefObject<HTMLElement | null>,
  transformRef: RefObject<ReactZoomPanPinchContentRef | null>,
  minScale: number,
  maxScale: number,
) => {
  const motionRef = useRef<ZoomMotion>({ target: 1, anchorX: 0, anchorY: 0, frame: 0 })

  const runFrame = useCallback(
    function runFrame() {
      const motion = motionRef.current
      const transform = transformRef.current
      if (!transform) {
        motion.frame = 0
        return
      }
      const { scale, positionX, positionY } = transform.instance.state
      const remaining = motion.target - scale
      const nextScale =
        Math.abs(remaining) <= motion.target * SETTLE_RATIO ? motion.target : scale + remaining * EASING_PER_FRAME
      const contentX = (motion.anchorX - positionX) / scale
      const contentY = (motion.anchorY - positionY) / scale
      transform.setTransform(motion.anchorX - contentX * nextScale, motion.anchorY - contentY * nextScale, nextScale, 0)
      motion.frame = nextScale === motion.target ? 0 : window.requestAnimationFrame(runFrame)
    },
    [transformRef],
  )

  const zoomTowards = useCallback(
    (factor: number, anchorX: number, anchorY: number) => {
      const transform = transformRef.current
      if (!transform) return
      const motion = motionRef.current
      const startScale = motion.frame ? motion.target : transform.instance.state.scale
      motion.target = clamp(startScale * factor, minScale, maxScale)
      motion.anchorX = anchorX
      motion.anchorY = anchorY
      if (!motion.frame) motion.frame = window.requestAnimationFrame(runFrame)
    },
    [transformRef, minScale, maxScale, runFrame],
  )

  const zoomBy = useCallback(
    (factor: number) => {
      const wrapper = transformRef.current?.instance.wrapperComponent
      if (wrapper) zoomTowards(factor, wrapper.clientWidth / 2, wrapper.clientHeight / 2)
    },
    [transformRef, zoomTowards],
  )

  useEffect(() => {
    const container = containerRef.current
    const motion = motionRef.current
    if (!container) return

    const handleWheel = (event: WheelEvent) => {
      const wrapper = transformRef.current?.instance.wrapperComponent
      if (!wrapper || !(event.target instanceof Node) || !wrapper.contains(event.target)) return
      event.preventDefault()
      const sensitivity = event.ctrlKey ? PINCH_SENSITIVITY : WHEEL_SENSITIVITY
      const rect = wrapper.getBoundingClientRect()
      zoomTowards(
        Math.exp(-wheelPixels(event, wrapper.clientHeight) * sensitivity),
        event.clientX - rect.left,
        event.clientY - rect.top,
      )
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      container.removeEventListener('wheel', handleWheel)
      window.cancelAnimationFrame(motion.frame)
      motion.frame = 0
    }
  }, [containerRef, transformRef, zoomTowards])

  return zoomBy
}
