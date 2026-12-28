import { TextField } from '@/components/TextField'
import { profileError } from './queries'

interface Props {
  value: string
  onChange: (value: string) => void
  /** Why the last save failed. */
  error: unknown
}

export function UsernameField({ value, onChange, error }: Props) {
  return (
    <TextField
      label="Username"
      value={value}
      onChange={(event) => onChange(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      required
      minLength={3}
      maxLength={24}
      hint="People find you by this. Lowercase letters, numbers and underscores."
      error={profileError(error)}
    />
  )
}
