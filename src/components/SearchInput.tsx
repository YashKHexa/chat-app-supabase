import { Search, X } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './ui/input-group'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}

export function SearchInput({ label, value, onChange, autoFocus }: Props) {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        // Results appear while typing, so Enter must not submit a form around this.
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
        placeholder={label}
        aria-label={label}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Clear search" onClick={() => onChange('')}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
