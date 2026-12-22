import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'

export function PillGroup({ children, ...props }: ComponentPropsWithoutRef<'div'>) {
  const root = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const hovered = useRef<HTMLElement | null>(null)
  const focused = useRef<HTMLElement | null>(null)

  function itemFrom(target?: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement>('a,button') : null
  }

  function paint() {
    const group = root.current!
    const pill = marker.current!
    const activeHover = hovered.current && group.contains(hovered.current) ? hovered.current : null
    const activeFocus = focused.current && group.contains(focused.current) ? focused.current : null
    const item = activeHover ?? activeFocus ?? group.querySelector<HTMLElement>(':focus-visible') ?? group.querySelector<HTMLElement>('[aria-pressed="true"]')
    pill.hidden = !item
    if (!item) return
    pill.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`
    pill.style.width = `${item.offsetWidth}px`
    pill.style.height = `${item.offsetHeight}px`
  }

  useLayoutEffect(() => {
    const group = root.current!
    const observer = new ResizeObserver(paint)
    for (const item of group.querySelectorAll('a,button')) observer.observe(item)
    observer.observe(group)
    const selection = new MutationObserver(paint)
    selection.observe(group, { subtree: true, attributeFilter: ['aria-pressed'] })
    return () => {
      observer.disconnect()
      selection.disconnect()
    }
  }, [])

  return (
    <div {...props} ref={root} onPointerOver={event => {
      if (event.pointerType !== 'mouse') return
      const item = itemFrom(event.target)
      if (item) hovered.current = item
      paint()
    }} onPointerLeave={() => {
      hovered.current = null
      paint()
    }} onFocus={event => {
      focused.current = itemFrom(event.target)
      paint()
    }} onBlur={event => {
      focused.current = event.currentTarget.contains(event.relatedTarget) ? itemFrom(event.relatedTarget) : null
      paint()
    }}>
      <span ref={marker} className="pill-marker" aria-hidden="true" hidden />
      {children}
    </div>
  )
}
