import { useEffect, useMemo } from 'react'
import type { AttachmentState } from '../types'
import { attachmentUploadName } from './payload'

export function useAttachmentPreviewUrls(attachments: AttachmentState[]) {
  const urls = useMemo(
    () => new Map<string, string>(attachments.map((attachment) => [`attachment://${attachmentUploadName(attachment)}`, URL.createObjectURL(attachment.file)])),
    [attachments]
  )

  useEffect(() => () => {
    urls.forEach((url) => URL.revokeObjectURL(url))
  }, [urls])

  return (source: string) => urls.get(source) ?? source
}
