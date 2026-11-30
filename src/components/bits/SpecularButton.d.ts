import type { CSSProperties, ReactNode } from 'react'

declare interface SpecularButtonProps {
  children?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  radius?: number
  tint?: string
  tintOpacity?: number
  blur?: number
  textColor?: string
  lineColor?: string
  baseColor?: string
  intensity?: number
  idleIntensity?: number
  shineSize?: number
  shineFade?: number
  thickness?: number
  glow?: number
  followMouse?: boolean
  autoAnimate?: boolean
  proximity?: number
  onClick?: (e: unknown) => void
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  className?: string
  style?: CSSProperties
}

declare const SpecularButton: (props: SpecularButtonProps) => JSX.Element
export default SpecularButton
