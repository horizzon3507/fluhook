interface MarkdownEditableProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  className: string
}

export function MarkdownEditable({ value, onChange, placeholder, ariaLabel, className }: MarkdownEditableProps) {
  return (
    <textarea
      className={className}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      rows={1}
    />
  )
}
