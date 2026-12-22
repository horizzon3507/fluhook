import { useRef, type KeyboardEvent } from 'react'

// Focus follows the keys. Only segmented controls also commit the focused value.
export function useChoiceKeys(labels: string[], select?: (index: number) => void) {
  const search = useRef({ text: '', time: 0 })

  return (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, [role="option"]'))
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (index < 0) return
    const { key, timeStamp } = event
    let next: number
    if (key === 'Home') next = 0
    else if (key === 'End') next = items.length - 1
    else if (key === 'ArrowDown' || (select && key === 'ArrowRight')) next = (index + 1) % items.length
    else if (key === 'ArrowUp' || (select && key === 'ArrowLeft')) next = (index + items.length - 1) % items.length
    else if (key.length === 1 && key !== ' ') {
      const letter = key.toLocaleLowerCase()
      const previous = timeStamp - search.current.time < 650 ? search.current.text : ''
      const text = previous === letter ? letter : previous + letter
      search.current = { text, time: timeStamp }
      const start = text.length === 1 ? index + 1 : index
      next = -1
      for (let offset = 0; offset < labels.length; offset++) {
        const candidate = (start + offset) % labels.length
        if (labels[candidate].toLocaleLowerCase().startsWith(text)) {
          next = candidate
          break
        }
      }
      if (next < 0) return
    } else return
    event.preventDefault()
    items[next].focus()
    select?.(next)
  }
}
