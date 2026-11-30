import type { CSSProperties, ElementType, ReactNode } from 'react'

declare interface PillNavItem {
  label: string
  href?: string
  icon?: ReactNode
  ariaLabel?: string
}

declare interface PillNavProps {
  logo?: string | ReactNode
  logoAlt?: string
  logoHref?: string
  items: PillNavItem[]
  activeHref?: string
  defaultActiveIndex?: number
  onItemClick?: (item: PillNavItem, index: number, event: unknown) => void
  linkComponent?: ElementType
  layout?: string
  surface?: string
  size?: string
  highlightColor?: string
  highlightTextColor?: string
  barColor?: string
  textColor?: string
  bounce?: number
  itemStyle?: string
  hoverEffect?: string
  indicator?: string
  theme?: string
  className?: string
  style?: CSSProperties
}

declare const PillNav: (props: PillNavProps) => JSX.Element
export default PillNav
