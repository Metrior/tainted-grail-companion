import { Box } from '@mui/material'
import { useId } from 'react'
import { HEADING_FONT } from '../../theme'

const CENTER = 50
const WAX_RADIUS = 43
const WAX_BUMPS = [0, 2.4, -1.1, 3.2, 0.6, -1.8, 1.9, -0.4, 2.8, -1.4, 0.9, 2.1, -2.1, 1.2, 3.3, -0.8, 1.5, -1.6]

const toPoint = (bump: number, index: number) => {
  const angle = (index / WAX_BUMPS.length) * Math.PI * 2
  const radius = WAX_RADIUS + bump
  return { x: CENTER + Math.cos(angle) * radius, y: CENTER + Math.sin(angle) * radius }
}

const smoothClosedPath = (points: { x: number; y: number }[]) => {
  const count = points.length
  const segments = points.map((current, index) => {
    const previous = points[(index - 1 + count) % count]
    const next = points[(index + 1) % count]
    const afterNext = points[(index + 2) % count]
    const control1 = { x: current.x + (next.x - previous.x) / 6, y: current.y + (next.y - previous.y) / 6 }
    const control2 = { x: next.x - (afterNext.x - current.x) / 6, y: next.y - (afterNext.y - current.y) / 6 }
    return `C ${control1.x.toFixed(2)} ${control1.y.toFixed(2)} ${control2.x.toFixed(2)} ${control2.y.toFixed(2)} ${next.x.toFixed(2)} ${next.y.toFixed(2)}`
  })
  return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} ${segments.join(' ')} Z`
}

const WAX_OUTLINE = smoothClosedPath(WAX_BUMPS.map(toPoint))

interface WaxSealProps {
  label?: string
  size?: number
}

export const WaxSeal = ({ label = 'Active', size = 82 }: WaxSealProps) => {
  const id = useId()
  const waxGradient = `${id}-wax`
  const pressGradient = `${id}-press`

  return (
    <Box
      component="svg"
      viewBox="0 0 100 100"
      role="img"
      aria-label={`${label} campaign`}
      sx={{
        width: size,
        height: size,
        display: 'block',
        overflow: 'visible',
        filter: 'drop-shadow(0 3px 3px rgba(24, 4, 2, 0.55)) drop-shadow(0 8px 10px rgba(24, 4, 2, 0.25))',
      }}
    >
      <defs>
        <radialGradient id={waxGradient} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#a52a22" />
          <stop offset="0.42" stopColor="#6e110d" />
          <stop offset="1" stopColor="#360504" />
        </radialGradient>
        <radialGradient id={pressGradient} cx="58%" cy="62%" r="62%">
          <stop offset="0" stopColor="#7a1510" />
          <stop offset="0.75" stopColor="#5a0c09" />
          <stop offset="1" stopColor="#420706" />
        </radialGradient>
      </defs>

      <circle cx="88" cy="74" r="4.2" fill={`url(#${waxGradient})`} />
      <circle cx="14" cy="26" r="2.6" fill={`url(#${waxGradient})`} />
      <path d={WAX_OUTLINE} fill={`url(#${waxGradient})`} />
      <path d={WAX_OUTLINE} fill="none" stroke="rgba(255, 150, 130, 0.18)" strokeWidth="0.8" transform="translate(-0.6 -0.6)" />

      <circle cx={CENTER} cy={CENTER} r="32" fill={`url(#${pressGradient})`} />
      <circle cx={CENTER} cy={CENTER} r="31.2" fill="none" stroke="rgba(18, 0, 0, 0.6)" strokeWidth="2.2" transform="translate(-0.7 -0.7)" />
      <circle cx={CENTER} cy={CENTER} r="32" fill="none" stroke="rgba(255, 160, 140, 0.3)" strokeWidth="1" transform="translate(0.8 0.9)" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r="26.5"
        fill="none"
        stroke="rgba(170, 48, 38, 0.85)"
        strokeWidth="1.3"
        strokeDasharray="0.1 3.1"
        strokeLinecap="round"
      />

      <g fontFamily={HEADING_FONT} fontSize="15" textAnchor="middle" letterSpacing="0.6">
        <text x={CENTER + 0.8} y={CENTER + 5.8} fill="rgba(20, 0, 0, 0.7)">
          {label}
        </text>
        <text x={CENTER - 0.5} y={CENTER + 4.5} fill="rgba(255, 170, 150, 0.35)">
          {label}
        </text>
        <text x={CENTER} y={CENTER + 5} fill="#8f1f18">
          {label}
        </text>
      </g>

      <ellipse cx="34" cy="26" rx="13" ry="5.5" fill="#fff" opacity="0.09" transform="rotate(-32 34 26)" />
      <ellipse cx="30" cy="24" rx="3.5" ry="1.3" fill="#fff" opacity="0.2" transform="rotate(-32 30 24)" />
    </Box>
  )
}
