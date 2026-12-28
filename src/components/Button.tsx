import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

const styles = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/85',
  secondary: 'border bg-card hover:bg-muted',
  danger: 'border bg-card text-destructive hover:bg-muted',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof styles
  busy?: boolean
}

export function Button({
  variant = 'primary',
  busy = false,
  className = '',
  disabled,
  children,
  ...props
}: Props) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-medium transition-colors disabled:opacity-50 ${styles[variant]} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy}
      {...props}
    >
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
