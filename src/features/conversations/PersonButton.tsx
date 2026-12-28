import { Check } from 'lucide-react'
import { Avatar } from '../../components/Avatar'
import type { PersonSummary } from '../../lib/types'

interface Props {
  person: PersonSummary
  selected: boolean
  disabled: boolean
  onClick: () => void
}

export function PersonButton({ person, selected, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted disabled:opacity-50"
    >
      <Avatar name={person.display_name} path={person.avatar_path} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{person.display_name}</span>
        <span className="block truncate text-sm text-muted-foreground">@{person.username}</span>
      </span>
      {selected && <Check className="size-5" aria-hidden />}
    </button>
  )
}
