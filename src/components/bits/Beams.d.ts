import type { CSSProperties } from 'react'

declare interface BeamsProps {
  color?: string
  beamWidth?: number
  rotation?: number
  speed?: number
  waveLength?: number
  depth?: number
  glow?: number
  opacity?: number
  mouseInteraction?: boolean
  intro?: boolean
  paused?: boolean
  className?: string
  style?: CSSProperties
}

declare const Beams: (props: BeamsProps) => JSX.Element
export default Beams
