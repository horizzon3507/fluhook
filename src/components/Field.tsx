import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

interface FieldShellProps {
  label: string
  children: ReactNode
  hint?: string
  count?: number
  max?: number
}

export function FieldShell({ label, children, hint, count, max }: FieldShellProps) {
  return (
    <label className="field-shell">
      <span className="field-heading">
        <span>{label}</span>
        {typeof count === 'number' && max ? (
          <span className={count > max ? 'count count-over' : 'count'}>
            {count}/{max}
          </span>
        ) : null}
      </span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  )
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`text-input ${props.className ?? ''}`} />
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`text-input text-area ${props.className ?? ''}`} />
}
