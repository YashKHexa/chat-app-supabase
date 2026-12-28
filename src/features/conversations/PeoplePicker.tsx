import { useState } from 'react'
import { SearchInput } from '../../components/SearchInput'
import { Spinner } from '../../components/Spinner'
import type { PersonSummary } from '../../lib/types'
import { useDebounced } from '../../lib/useDebounced'
import { PersonButton } from './PersonButton'
import { usePeopleSearch } from './queries'

interface Props {
  onPick: (person: PersonSummary) => void
  /** Ids shown with a tick. */
  selected?: string[]
  /** Ids left out of the results. */
  exclude?: string[]
  disabled?: boolean
}

export function PeoplePicker({ onPick, selected = [], exclude = [], disabled = false }: Props) {
  const [text, setText] = useState('')
  const term = useDebounced(text.trim())
  const { data, isFetching, isError } = usePeopleSearch(term)
  const people = data?.filter((person) => !exclude.includes(person.id)) ?? []

  let message = ''
  if (term.length < 2) message = 'Type at least 2 letters to find someone.'
  else if (isError) message = 'Search failed. Try again.'
  else if (!people.length && !isFetching) message = 'Nobody found. Check the spelling.'

  return (
    <div className="grid gap-2">
      <SearchInput label="Name or username" value={text} onChange={setText} autoFocus />
      <div className="min-h-48" aria-live="polite">
        {message && <p className="p-3 text-sm text-muted-foreground">{message}</p>}
        {!message && !people.length && <Spinner label="Searching" />}
        {!message && (
          <ul>
            {people.map((person) => (
              <li key={person.id}>
                <PersonButton
                  person={person}
                  selected={selected.includes(person.id)}
                  disabled={disabled}
                  onClick={() => onPick(person)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
