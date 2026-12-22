import { useEffect, useState } from 'react'
import { normalizeWebhookUrl } from './payload'

interface WebhookIdentity {
  endpoint: string
  name: string
  avatarUrl: string
}

function identityEndpoint(input: string) {
  try {
    const url = new URL(normalizeWebhookUrl(input))
    if (!['https://fluxer.com', 'https://api.fluxer.app', 'https://api.fluxer.com'].includes(url.origin)) return ''
    if (!/^\/(?:api\/)?(?:v\d+\/)?webhooks\/\d+\/[\w-]+\/?$/.test(url.pathname)) return ''
    return url.origin + url.pathname.replace(/\/$/, '')
  } catch {
    return ''
  }
}

export function useWebhookIdentity(input: string) {
  const endpoint = identityEndpoint(input)
  const [identity, setIdentity] = useState<WebhookIdentity | null>(null)

  useEffect(() => {
    if (!endpoint) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          credentials: 'omit',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          cache: 'no-store',
        })
        if (!response.ok) return
        const { id, name, avatar } = await response.json()
        if (controller.signal.aborted || id !== endpoint.split('/').at(-2)) return
        const hash = typeof avatar === 'string' && /^[\w-]+$/.test(avatar) ? avatar : ''
        setIdentity({
          endpoint,
          name: typeof name === 'string' ? name : '',
          avatarUrl: hash ? `https://fluxerusercontent.com/avatars/${id}/${hash}.webp?size=128` : '',
        })
      } catch {
        // The editor remains usable when the webhook cannot be read.
      }
    }, 400)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [endpoint])

  return identity?.endpoint === endpoint ? identity : null
}
