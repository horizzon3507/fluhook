import type { CSSProperties } from 'react'

declare interface LightfallProps {
  colors?: string[]
  backgroundColor?: string
  speed?: number
  streakCount?: number
  streakWidth?: number
  streakLength?: number
  density?: number
  twinkle?: number
  glow?: number
  backgroundGlow?: number
  headGlow?: number
  depth?: number
  bloom?: number
  zoom?: number
  mouseInteraction?: boolean
  holdToWarp?: boolean
  intro?: boolean
  paused?: boolean
  className?: string
  style?: CSSProperties
}

declare const Lightfall: (props: LightfallProps) => JSX.Element
export default Lightfall
