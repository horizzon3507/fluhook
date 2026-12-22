import { IconCheck, IconCopy, IconDownload, PayloadIcon } from '../DuoIcons'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useChoiceKeys } from './useChoiceKeys'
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

const formats: CodeFormat[] = ['json', ...codeFormats.map(item => item.id)]

const downloadMeta: Record<CodeFormat, { filename: string; type: string }> = {
  json: { filename: 'fluhook-payload.json', type: 'application/json' },
  yuzuha: { filename: 'fluhook-yuzuha.ts', type: 'text/plain' },
  fluxerjs: { filename: 'fluhook-fluxer.js', type: 'text/javascript' },
  fluxerpy: { filename: 'fluhook-fluxer.py', type: 'text/x-python' },
}

type Notice = { kind: 'copied' | 'download' | 'error'; message: string }

function codeLines(output: string, format: CodeFormat) {
  // Retain literal whitespace for selecting and copying, even when a line wraps.
  return output.split(/(?<=\n)/).map((line, index) => {
    const indent = Math.min(8, line.length - line.trimStart().length)
    const key = format === 'json' ? line.match(/^ *"\w+":/)?.[0] : undefined
    return (
      <span className="code-line" key={index}
        style={{ animationDelay: `${Math.min(index, 12) * 17}ms`, paddingInlineStart: `${indent}ch`, textIndent: `-${indent}ch` }}>
        {key && <span className="code-key">{key}</span>}{line.slice(key?.length ?? 0)}
      </span>
    )
  })
}

export function JsonPanel({ json, webhookUrl, wait, hasAttachments, attachmentSources }: JsonPanelProps) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const copied = notice?.kind === 'copied'
  const outputId = useId()
  const helpId = useId()
  const copyAttempt = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const [format, setFormat] = useState<CodeFormat>('json')
  const output = useMemo(
    () => generateCode({ format, json, webhookUrl, wait, hasAttachments, attachmentSources }),
    [attachmentSources, format, hasAttachments, json, wait, webhookUrl],
  )

  const lines = useMemo(() => codeLines(output, format), [output, format])
  const navigate = useChoiceKeys(formats.map(item => formatLabels[item]), index => setFormat(formats[index]))

  useEffect(() => {
    setNotice(null)
    return () => {
      copyAttempt.current++
      window.clearTimeout(timer.current)
    }
  }, [format, output])

  const announce = (kind: Notice['kind'], message: string) => {
    window.clearTimeout(timer.current)
    setNotice({ kind, message })
    if (kind === 'error') return
    timer.current = window.setTimeout(() => setNotice(null), 2400)
  }

  const copy = async () => {
    const attempt = ++copyAttempt.current
    try {
      await navigator.clipboard.writeText(output)
      if (attempt === copyAttempt.current) announce('copied', format === 'json' ? 'JSON copiado.' : 'Código copiado.')
    } catch {
      if (attempt !== copyAttempt.current) return
      announce('error', 'Não foi possível copiar. Selecione o texto abaixo e copie manualmente.')
    }
  }

  const download = () => {
    copyAttempt.current++
    const meta = downloadMeta[format]
    const blob = new Blob([output], { type: meta.type })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = meta.filename
    anchor.click()
    URL.revokeObjectURL(url)
    announce('download', `Download de ${meta.filename} solicitado.`)
  }

  return (
    <section className="json-panel" aria-label="Exportar mensagem">
      <div className="json-header">
        <span key={format} className="export-title"><PayloadIcon size={21} />{format === 'json' ? (hasAttachments ? 'payload_json multipart' : 'Payload JSON') : `Código ${formatLabels[format]}`}</span>
        <div className="json-actions">
          <button type="button" className="small-button" onClick={copy}>
            {copied ? <IconCheck size={17} /> : <IconCopy size={17} />}
            {copied ? 'Copiado' : format === 'json' ? 'Copiar JSON' : 'Copiar código'}
          </button>
          <button type="button" className="small-button" onClick={download}>
            <IconDownload size={17} /> Baixar
          </button>
        </div>
      </div>
      <span className="sr-only" id={helpId}>Use as setas para escolher um formato ou digite o nome.</span>
      <div className="code-format-tabs" role="group" aria-label="Formato de exportação"
        aria-describedby={helpId} onKeyDown={navigate}>
        {formats.map((item) => (
          <button
            key={item}
            type="button"
            tabIndex={format === item ? 0 : -1}
            aria-controls={outputId}
            aria-pressed={format === item}
            className={format === item ? 'active' : ''}
            onClick={() => setFormat(item)}
          >
            {formatLabels[item]}
          </button>
        ))}
      </div>
      {hasAttachments && format === 'json' ? <p className="json-note">Os arquivos binários entram como `files[n]` no envio; este JSON carrega só os metadados.</p> : null}
      <div role="status" className={notice?.kind === 'error' ? 'copy-error' : 'sr-only'}>{notice?.message}</div>
      <pre key={format} id={outputId} role="region" tabIndex={0}
        aria-label={format === 'json' ? 'JSON gerado' : `Código em ${formatLabels[format]}`}>
        <code>{lines}</code>
      </pre>
    </section>
  )
}
