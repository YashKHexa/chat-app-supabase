import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Spinner } from '../../components/Spinner'
import type { Conversation } from '../../lib/types'
import { useAddMember } from './actions'
import { MemberRow } from './MemberRow'
import { PeoplePicker } from './PeoplePicker'
import { useMembers } from './queries'

export function GroupMembers({ conversation }: { conversation: Conversation }) {
  const { data: members } = useMembers(conversation.id)
  const add = useAddMember(conversation.id)
  const [adding, setAdding] = useState(false)

  if (!members) return <Spinner label="Loading members" />
  return (
    <section className="grid gap-3 border-t border-line pt-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Members ({members.length})</h3>
        {conversation.my_role !== 'member' && (
          <Button variant="secondary" onClick={() => setAdding(!adding)} aria-expanded={adding}>
            <UserPlus className="size-4" aria-hidden />
            {adding ? 'Done' : 'Add people'}
          </Button>
        )}
      </div>
      {adding && (
        <PeoplePicker
          exclude={members.map((member) => member.user_id)}
          disabled={add.isPending}
          onPick={(person) => add.mutate(person.id)}
        />
      )}
      <ul>
        {members.map((member) => (
          <MemberRow key={member.user_id} member={member} conversation={conversation} />
        ))}
      </ul>
    </section>
  )
}
