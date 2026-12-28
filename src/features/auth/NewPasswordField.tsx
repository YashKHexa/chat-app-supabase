import { Field } from '../../components/Field'

export function NewPasswordField({ label }: { label: string }) {
  return (
    <Field
      label={label}
      name="password"
      type="password"
      autoComplete="new-password"
      required
      minLength={8}
      hint="At least 8 characters. Keep it safe: it cannot be reset by email."
    />
  )
}
