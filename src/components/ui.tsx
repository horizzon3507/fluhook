import SpecularButton from './bits/SpecularButton'
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'

type ButtonVariant = 'accent' | 'tile' | 'quiet' | 'danger'

const specularVariants: Record<ButtonVariant, { tint: string; tintOpacity: number; textColor: string; lineColor: string; baseColor: string }> = {
  accent: { tint: '#fb923c', tintOpacity: 0.22, textColor: '#ffffff', lineColor: '#fdba74', baseColor: '#7c2d12' },
  tile: { tint: '#ffffff', tintOpacity: 0.07, textColor: '#f5f5f5', lineColor: '#ffffff', baseColor: '#525252' },
  quiet: { tint: '#ffffff', tintOpacity: 0.04, textColor: '#e8e6e3', lineColor: '#ffffff', baseColor: '#525252' },
  danger: { tint: '#f87171', tintOpacity: 0.16, textColor: '#fecaca', lineColor: '#f87171', baseColor: '#7f1d1d' },
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "accent", className = "", type = "button", children, onClick, disabled }, _ref) => (
    <SpecularButton
      size="sm"
      radius={10}
      intensity={0}
      idleIntensity={0.22}
      followMouse
      proximity={200}
      disabled={disabled}
      type={type}
      onClick={onClick as never}
      className={className}
      {...specularVariants[variant]}
    >
      {children}
    </SpecularButton>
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
