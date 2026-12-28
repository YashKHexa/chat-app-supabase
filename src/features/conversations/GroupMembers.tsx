import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { LoadError } from '@/components/LoadError'
import { RowSkeletons } from '@/components/RowSkeletons'
import { Button } from '@/components/ui/button'
import type { Conversation } from '@/lib/types'
import { useAddMember } from './actions'
import { MemberRow } from './MemberRow'
import { PeoplePicker } from './PeoplePicker'
import { useMembers } from './queries'

export function GroupMembers({ conversation }: { conversation: Conversation }) {
  const { data: members, isPending, refetch } = useMembers(conversation.id)
  const add = useAddMember(conversation.id)
  const [adding, setAdding] = useState(false)

  if (isPending) return <RowSkeletons label="Loading members" />
  if (!members) {
    return <LoadError title="Members could not be loaded" onRetry={() => void refetch()} />
  }
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium">Members ({members.length})</h3>
        {conversation.my_role !== 'member' && (
          <Button
            variant="outline"
            size="sm"
            aria-expanded={adding}
            onClick={() => setAdding(!adding)}
          >
            {!adding && <UserPlus data-icon="inline-start" />}
            {adding ? 'Done' : 'Add people'}
          </Button>
        )}
      </div>
      {adding && (
        <PeoplePicker
          autoFocus
          exclude={members.map((member) => member.user_id)}
          disabled={add.isPending}
          onPick={(person) => add.mutate(person.id)}
        />
      )}
      <ul>
        {members.map((member) => (
          <li key={member.user_id}>
            <MemberRow member={member} conversation={conversation} />
          </li>
        ))}
      </ul>
    </section>
  )
}
