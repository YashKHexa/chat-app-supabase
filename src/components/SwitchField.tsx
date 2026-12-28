import { useId } from 'react'
import { Field, FieldContent, FieldDescription, FieldLabel } from './ui/field'
import { Switch } from './ui/switch'

interface Props {
  label: string
  description?: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function SwitchField({ label, description, checked, disabled = false, onChange }: Props) {
  const id = useId()
  return (
    <Field orientation="horizontal" data-disabled={disabled}>
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {description && <FieldDescription id={`${id}-hint`}>{description}</FieldDescription>}
      </FieldContent>
      <Switch
        id={id}
        aria-describedby={description && `${id}-hint`}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </Field>
  )
}
