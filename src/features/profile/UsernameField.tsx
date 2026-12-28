import { Field } from '../../components/Field'

interface Props {
  value: string
  onChange: (value: string) => void
}

export function UsernameField({ value, onChange }: Props) {
  return (
    <Field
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
    />
  )
}
