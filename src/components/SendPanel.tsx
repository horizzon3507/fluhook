import { useEffect, useRef, useState } from 'react'
import {
  exportDraftJson,
  importDraftJson,
  loadWebhooks,
  saveWebhooks,
  type SavedWebhook,
} from '../lib/storage'
import type { MessageDraft } from '../lib/types'
import { isEmpty, toPayload } from '../lib/types'
import {
  editWebhookMessage,
  executeWebhook,
  parseWebhookUrl,
  WebhookError,
} from '../lib/webhook'
import { Button, Field, Input } from './ui'

type Feedback =
  | { kind: 'success'; text: string }
  | { kind: 'error'; text: string }
  | null

export function SendPanel({
  draft,
  onLoadDraft,
}: {
  draft: MessageDraft
  onLoadDraft: (draft: MessageDraft) => void
}) {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [saved, setSaved] = useState<SavedWebhook[]>([])
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [sending, setSending] = useState(false)
  const [lastMessageId, setLastMessageId] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEmpty(toPayload(draft))) {
      setFeedback(null)
      setLastMessageId(null)
    }
  }, [draft])

  useEffect(() => {
    const hooks = loadWebhooks()
    setSaved(hooks)
    if (hooks.length && !webhookUrl) setWebhookUrl(hooks[0].url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const parsedUrl = webhookUrl.trim() ? parseWebhookUrl(webhookUrl) : null
  const urlInvalid = webhookUrl.trim().length > 0 && !parsedUrl
  const payload = toPayload(draft)
  const empty = isEmpty(payload)

  const rememberWebhook = (url: string) => {
    if (saved.some((w) => w.url === url)) return
    const name = url.replace(/^https?:\/\//, '').split('/')[0]
    const next = [{ name, url }, ...saved].slice(0, 10)
    setSaved(next)
    saveWebhooks(next)
  }

  const send = async () => {
    setSending(true)
    setFeedback(null)
    try {
      const result = await executeWebhook(webhookUrl, payload)
      setLastMessageId(result.messageId ?? null)
      rememberWebhook(webhookUrl)
      setFeedback({
        kind: 'success',
        text: result.messageId
          ? 'Message sent — you can still edit it below.'
          : 'Message sent.',
      })
    } catch (err) {
      setFeedback({
        kind: 'error',
        text:
            err instanceof WebhookError
              ? err.message
              : 'Unable to send. Check your connection and try again.',
      })
    } finally {
      setSending(false)
    }
  }

  const editLast = async () => {
    if (!lastMessageId) return
    setSending(true)
    setFeedback(null)
    try {
      await editWebhookMessage(webhookUrl, lastMessageId, payload)
      setFeedback({ kind: 'success', text: 'Message edited.' })
    } catch (err) {
      setFeedback({
        kind: 'error',
        text:
            err instanceof WebhookError
              ? err.message
              : 'Unable to edit the message. Check your connection and try again.',
      })
    } finally {
      setSending(false)
    }
  }

  const exportJson = () => {
    const blob = new Blob([exportDraftJson(draft)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'fluhook-message.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (file: File) => {
    const text = await file.text()
    const imported = importDraftJson(text)
    if (imported) {
      onLoadDraft(imported)
      setFeedback({ kind: 'success', text: 'Message imported.' })
    } else {
      setFeedback({ kind: 'error', text: 'That file is not a fluhook message — use a JSON file exported from fluhook.' })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Field
        label="Webhook URL"
        hint="Community settings → Webhooks on your Fluxer instance"
      >
        <Input
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://fluxer.com/api/webhooks/…/…"
          type="url"
          spellCheck={false}
        />
      </Field>

      {urlInvalid ? (
        <p className="text-[var(--text-micro)] text-[var(--color-danger-text)]">
          That doesn't look like a Fluxer webhook URL — copy it from Community settings → Webhooks.
        </p>
      ) : null}

      {saved.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[var(--text-micro)] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            Saved
          </span>
          {saved.map((w) => (
            <button
              key={w.url}
              type="button"
              onClick={() => setWebhookUrl(w.url)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                w.url === webhookUrl
                  ? 'bg-[var(--color-accent-face)] text-[var(--color-accent-on)]'
                  : 'bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2-hover)]'
              }`}
            >
              {w.name}
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button
          onClick={send}
          disabled={sending || !parsedUrl || empty}
          title={empty ? 'Write a message or add an embed first' : undefined}
        >
          {sending ? 'Sending…' : 'Send message'}
        </Button>
        {lastMessageId ? (
          <Button variant="tile" onClick={editLast} disabled={sending || empty}>
            Edit sent message
          </Button>
        ) : null}
        <Button variant="quiet" onClick={exportJson}>
          Export JSON
        </Button>
        <Button variant="quiet" onClick={() => fileInput.current?.click()}>
          Import JSON
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void importJson(file)
            e.target.value = ''
          }}
        />
      </div>

      {feedback ? (
        <p
          role="status"
          className={`text-[var(--text-meta)] font-medium ${
            feedback.kind === 'success'
              ? 'text-[var(--color-success-text)]'
              : 'text-[var(--color-danger-text)]'
          }`}
        >
          {feedback.text}
        </p>
      ) : null}
    </div>
  )
}
