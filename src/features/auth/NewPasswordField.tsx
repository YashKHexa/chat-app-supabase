import { PasswordField } from '@/components/PasswordField'

export function NewPasswordField({ label }: { label: string }) {
  return (
    <PasswordField
      label={label}
      name="password"
      autoComplete="new-password"
      required
      minLength={8}
      hint="At least 8 characters. Keep it safe: it cannot be reset by email."
    />
  )
}
