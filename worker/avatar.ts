// The URL carries the thumbnail itself, so no file storage or upload credentials are needed.
export function avatarBytes(path: string) {
  const match = /^\/avatar\/([A-Za-z0-9_-]{16,1960})\.webp$/.exec(path)
  if (!match || match[1].length % 4 === 1) return null
  const raw = atob(match[1].replaceAll('-', '+').replaceAll('_', '/'))
  if (!raw.startsWith('RIFF') || raw.slice(8, 15) !== 'WEBPVP8') return null
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

export const avatarHeaders = {
  'Content-Type': 'image/webp',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'private, max-age=86400',
}
