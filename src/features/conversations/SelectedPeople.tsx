import { X } from 'lucide-react'
import type { PersonSummary } from '../../lib/types'

interface Props {
  people: PersonSummary[]
  onRemove: (person: PersonSummary) => void
}

export function SelectedPeople({ people, onRemove }: Props) {
  if (!people.length) return null
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Selected people">
      {people.map((person) => (
        <li key={person.id}>
          <button
            type="button"
            onClick={() => onRemove(person)}
            aria-label={`Remove ${person.display_name}`}
            className="flex h-9 items-center gap-1.5 rounded-full bg-sunken pr-2 pl-3 text-sm"
          >
            {person.display_name}
            <X className="size-4" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  )
}
