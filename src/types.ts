export type EmbedMediaKey = 'imageUrl' | 'thumbnailUrl' | 'footerIconUrl'

export interface EmbedFieldState {
  id: string
  name: string
  value: string
  inline: boolean
}

export interface EmbedState {
  id: string
  title: string
  url: string
  description: string
  color: string
  timestamp: string
  authorName: string
  authorUrl: string
  authorIconUrl: string
  imageUrl: string
  imageAlt: string
  thumbnailUrl: string
  thumbnailAlt: string
  footerText: string
  footerIconUrl: string
  fields: EmbedFieldState[]
}

export interface AttachmentState {
  id: string
  file: File
  description: string
  uploadName?: string
  embedId?: string
  mediaKey?: EmbedMediaKey
}

export type MentionParse = 'users' | 'roles' | 'everyone'

export type PreviewTheme = 'light' | 'dark' | 'dark-legacy' | 'midnight'

export interface MessageState {
  webhookUrl: string
  content: string
  username: string
  avatarUrl: string
  threadId: string
  threadName: string
  appliedTags: string
  wait: boolean
  mentions: MentionParse[]
  embeds: EmbedState[]
}

export interface ValidationIssue {
  path: string
  message: string
}

export interface BuiltPayload {
  payload: Record<string, unknown>
  issues: ValidationIssue[]
  json: string
}
