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

    const canvas = root.current?.closest('.editable-chat-canvas')?.getBoundingClientRect()
    const workspace = root.current?.closest('.workspace-layout')?.getBoundingClientRect()
    const start = Math.max(0, canvas?.left ?? 0) + 6
    const end = Math.min(window.innerWidth, canvas?.right ?? window.innerWidth) - 6
    const upper = Math.max(0, workspace?.top ?? 0, canvas?.top ?? 0) + 6
    const lower = Math.min(window.innerHeight, canvas?.bottom ?? window.innerHeight) - 6
    const popoverWidth = Math.min(width, end - start)
    const maxHeight = Math.max(40, lower - upper)
    const left = Math.max(start, Math.min(rect.right + 4, end - popoverWidth))
    const top = Math.max(upper, Math.min(rect.top + 8, lower - height))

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
