import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PersonSummary } from '@/lib/types'

interface Props {
  people: PersonSummary[]
  onRemove: (person: PersonSummary) => void
}

export function SelectedPeople({ people, onRemove }: Props) {
  if (!people.length) return null
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Selected people">
      {people.map((person) => (
        <li key={person.id} className="max-w-full">
          <Button
            variant="secondary"
            size="sm"
            className="max-w-full"
            aria-label={`Remove ${person.display_name}`}
            onClick={() => onRemove(person)}
          >
            <span className="truncate">{person.display_name}</span>
            <X data-icon="inline-end" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
