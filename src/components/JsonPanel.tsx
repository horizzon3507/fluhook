import { IconCheck, IconCopy, IconDownload } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { codeFormats, generateCode, type CodeFormat } from '../lib/codegen'

interface JsonPanelProps {
  json: string
  webhookUrl: string
  wait: boolean
  hasAttachments: boolean
  attachmentSources: Record<string, string>
}

const formatLabels: Record<CodeFormat, string> = {
  json: 'payload',
  yuzuha: 'yuzuha',
  fluxerjs: 'fluxer.js',
  fluxerpy: 'fluxer.py',
}

const downloadMeta: Record<CodeFormat, { filename: string; type: string }> = {
  json: { filename: 'fluhook-payload.json', type: 'application/json' },
  yuzuha: { filename: 'fluhook-yuzuha.ts', type: 'text/plain' },
  fluxerjs: { filename: 'fluhook-fluxer.js', type: 'text/javascript' },
  fluxerpy: { filename: 'fluhook-fluxer.py', type: 'text/x-python' },
}

export function JsonPanel({ json, webhookUrl, wait, hasAttachments, attachmentSources }: JsonPanelProps) {
  const [copied, setCopied] = useState(false)
  const [format, setFormat] = useState<CodeFormat>('json')
  const output = useMemo(
    () => generateCode({ format, json, webhookUrl, wait, hasAttachments, attachmentSources }),
    [attachmentSources, format, hasAttachments, json, wait, webhookUrl],
  )

  const copy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  const download = () => {
    const meta = downloadMeta[format]
    const blob = new Blob([output], { type: meta.type })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = meta.filename
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="json-panel">
      <div className="json-header">
        <span>{format === 'json' ? (hasAttachments ? 'payload_json multipart' : 'payload JSON') : `código ${formatLabels[format]}`}</span>
        <div className="json-actions">
          <button type="button" className="small-button" onClick={copy}>
            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
            {copied ? 'copiado' : format === 'json' ? 'Copiar JSON' : 'Copiar código'}
          </button>
          <button type="button" className="small-button" onClick={download}>
            <IconDownload size={14} /> Baixar
          </button>
        </div>
      </div>
      <div className="code-format-tabs" role="group" aria-label="Formato de exportação">
        {(['json', ...codeFormats.map((item) => item.id)] as CodeFormat[]).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={format === item}
            className={format === item ? 'active' : ''}
            onClick={() => {
              setFormat(item)
              setCopied(false)
            }}
          >
            {formatLabels[item]}
          </button>
        ))}
      </div>
      {hasAttachments && format === 'json' ? <p className="json-note">Os arquivos binários entram como `files[n]` no envio; este JSON carrega só os metadados.</p> : null}
      <pre>{output}</pre>
    </section>
  )
}
