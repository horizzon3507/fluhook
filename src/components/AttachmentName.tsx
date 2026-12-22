import { useState } from 'react'
import { displayAttachmentName } from '../lib/payload'

export function AttachmentName({ name }: { name: string }) {
  const [expanded, setExpanded] = useState(false)
  const compact = displayAttachmentName(name)
  if (compact === name) return <bdi>{name}</bdi>
  return (
    <button type="button" className="attachment-name" title={name} aria-expanded={expanded}
      aria-label={name} onClick={() => setExpanded(!expanded)}>
      <bdi>{expanded ? name : compact}</bdi>
    </button>
  )
}
