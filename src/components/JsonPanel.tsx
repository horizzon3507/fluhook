import { Check, Copy, Download } from 'lucide-react'
import { useState } from 'react'

interface JsonPanelProps {
  json: string
  hasAttachments: boolean
}

export function JsonPanel({ json, hasAttachments }: JsonPanelProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(json)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  const download = () => {
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'fluhook-payload.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="json-panel">
      <div className="json-header">
        <span>{hasAttachments ? 'payload_json multipart' : 'payload JSON'}</span>
        <div className="json-actions">
          <button type="button" className="small-button" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'copiado' : 'copiar'}
          </button>
          <button type="button" className="small-button" onClick={download}>
            <Download size={14} /> baixar
          </button>
        </div>
      </div>
      {hasAttachments ? <p className="json-note">Os arquivos binários entram como `files[n]` no envio; este JSON carrega só os metadados.</p> : null}
      <pre>{json}</pre>
    </section>
  )
}
