import { useState, type FormEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { TextField } from '@/components/TextField'
import { FieldGroup } from '@/components/ui/field'
import type { PersonSummary } from '@/lib/types'
import { useCreateGroup } from './actions'
import { PeoplePicker } from './PeoplePicker'
import { SelectedPeople } from './SelectedPeople'

export function NewGroupForm({ onCreated }: { onCreated: (id: string) => void }) {
  const create = useCreateGroup()
  const [title, setTitle] = useState('')
  const [people, setPeople] = useState<PersonSummary[]>([])
  const userIds = people.map((person) => person.id)

  const toggle = (person: PersonSummary) =>
    setPeople(
      userIds.includes(person.id)
        ? people.filter((p) => p.id !== person.id)
        : [...people, person],
    )

  function submit(event: FormEvent) {
    event.preventDefault()
    create.mutate({ title: title.trim(), userIds }, { onSuccess: onCreated })
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <TextField
          label="Group name"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          autoFocus
          required
          maxLength={80}
        />
        <SelectedPeople people={people} onRemove={toggle} />
        <PeoplePicker onPick={toggle} selected={userIds} />
        <BusyButton
          type="submit"
          busy={create.isPending}
          disabled={!title.trim() || !people.length}
        >
          Create group
        </BusyButton>
      </FieldGroup>
    </form>
  )
}
