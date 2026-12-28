import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../components/Button'
import type { Conversation } from '../../lib/types'
import { useLeaveGroup } from './actions'
import { useMembers } from './queries'

export function LeaveGroup({ conversation }: { conversation: Conversation }) {
  const navigate = useNavigate()
  const leave = useLeaveGroup(conversation.id)
  const { data: members } = useMembers(conversation.id)
  const [asking, setAsking] = useState(false)

  if (!asking) {
    return (
      <Button variant="danger" className="justify-self-start" onClick={() => setAsking(true)}>
        Leave group
      </Button>
    )
  }

  let consequence = 'You will lose access to its messages.'
  if (members?.length === 1) consequence = 'You are the last member, so the group will be deleted.'
  else if (conversation.my_role === 'owner') consequence += ' Another member will become the owner.'

  return (
    <div className="grid gap-3 rounded-xl bg-sunken p-4">
      <p>
        Leave {conversation.title}? {consequence}
      </p>
      <div className="flex gap-2">
        <Button
          variant="danger"
          busy={leave.isPending}
          onClick={() =>
            leave.mutate(undefined, { onSuccess: () => void navigate('/', { replace: true }) })
          }
        >
          Leave group
        </Button>
        <Button variant="secondary" onClick={() => setAsking(false)}>
          Stay
        </Button>
      </div>
    </div>
  )
}
