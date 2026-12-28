import { Search, X } from 'lucide-react'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}

export function SearchInput({ label, value, onChange, autoFocus }: Props) {
  return (
    <div className="flex h-11 items-center gap-2 rounded-xl bg-muted pl-3 focus-within:outline-2 focus-within:outline-ring">
      <Search className="size-4 text-muted-foreground" aria-hidden />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
        autoFocus={autoFocus}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="grid size-11 place-items-center text-muted-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
