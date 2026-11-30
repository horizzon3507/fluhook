import ClickSpark from './bits/ClickSpark'
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'

type ButtonVariant = 'accent' | 'tile' | 'quiet' | 'danger'

const buttonVariants: Record<ButtonVariant, string> = {
  accent: 'r3d-accent',
  tile: 'r3d-tile',
  quiet: 'r3d-quiet',
  danger:
    'bg-[oklch(55%_.17_25)] text-white hover:bg-[oklch(60%_.19_25)] active:bg-[oklch(50%_.16_25)]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'accent', className = '', type = 'button', children, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`r3d inline-flex items-center justify-center gap-2 rounded-[var(--radius-s)] px-4 py-2 text-[var(--text-meta)] font-semibold select-none ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      <ClickSpark
        sparkColor={variant === 'accent' ? '#431407' : '#fb923c'}
        sparkCount={9}
        sparkRadius={18}
        sparkSize={9}
        duration={380}
        easing="ease-out"
        shape="line"
        className="inline-flex items-center justify-center gap-2"
      >
        {children}
      </ClickSpark>
    </button>
  ),
)
Button.displayName = 'Button'

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    className={`flux-field w-full px-3 py-2 text-[var(--text-meta)] ${className}`}
    {...props}
  />
))
Input.displayName = 'Input'

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...props }, ref) => (
  <textarea
    ref={ref}
    className={`flux-field w-full px-3 py-2 text-[var(--text-meta)] leading-relaxed resize-y ${className}`}
    {...props}
  />
))
TextArea.displayName = 'TextArea'

export function Field({
  label,
  suffix,
  hint,
  children,
}: {
  label: string
  suffix?: ReactNode
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-2 text-[var(--text-micro)] font-semibold text-[var(--color-text-muted)]">
        {label}
        {suffix ? (
          <span className="font-normal normal-case tracking-normal text-[var(--color-text-faint)]">
            {suffix}
          </span>
        ) : null}
      </span>
      {children}
      {hint ? (
        <span className="mt-1 block text-[var(--text-micro)] text-[var(--color-text-faint)]">
          {hint}
        </span>
      ) : null}
    </label>
  )
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`ledge-card p-5 ${className}`}>{children}</div>
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[var(--text-heading)] font-semibold leading-snug text-[var(--color-text-strong)]">
      {children}
    </h2>
  )
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex h-9 items-center gap-1.5 select-none"
    >
      <span
        className={`flex h-[1.05rem] w-[1.05rem] items-center justify-center rounded-[4px] border transition-colors ${
          checked
            ? 'border-transparent bg-[var(--color-accent-face)] text-[var(--color-accent-on)]'
            : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-0)] text-transparent group-hover:border-[oklch(60%_.1_277)]'
        }`}
      >
        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
          <path d="M2 6.2 4.8 9 10 3.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-xs text-[var(--color-text-muted)] group-hover:text-[var(--color-text-copy)]">
        {label}
      </span>
    </button>
  )
}
