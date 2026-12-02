import { useCallback, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react'

export function useFloatingPopover(
  root: RefObject<HTMLElement | null>,
  open: boolean,
  width: number,
  height: number,
) {
  const [style, setStyle] = useState<CSSProperties>({})

  const update = useCallback(() => {
    const rect = root.current?.getBoundingClientRect()
    if (!rect) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const popoverWidth = Math.min(width, viewportWidth - 16)
    const maxHeight = Math.max(180, viewportHeight - 16)
    const left = Math.max(8, Math.min(rect.left, viewportWidth - popoverWidth - 8))
    const below = rect.bottom + 8
    const above = rect.top - height - 8
    let top = below

    if (below + height > viewportHeight - 8 && above >= 8) top = above
    else top = Math.min(below, viewportHeight - height - 8)
    top = Math.max(8, top)

    setStyle({
      position: 'fixed',
      left,
      top,
      width: popoverWidth,
      maxHeight,
      zIndex: 80,
    })
  }, [height, root, width])

  useLayoutEffect(() => {
    if (!open) return
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, update])

  return style
}
