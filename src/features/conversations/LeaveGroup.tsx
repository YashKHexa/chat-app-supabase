import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import type { Conversation } from '@/lib/types'
import { useLeaveGroup } from './actions'
import { useMembers } from './queries'

export function LeaveGroup({ conversation }: { conversation: Conversation }) {
  const navigate = useNavigate()
  const leave = useLeaveGroup(conversation.id)
  const { data: members } = useMembers(conversation.id)
  const [asking, setAsking] = useState(false)

  let consequence = 'You will lose access to its messages.'
  if (members?.length === 1) consequence = 'You are the last member, so the group will be deleted.'
  else if (conversation.my_role === 'owner') consequence += ' Another member will become the owner.'

  return (
    <>
      <Button variant="destructive" className="self-start" onClick={() => setAsking(true)}>
        Leave group
      </Button>
      <ConfirmDialog
        title={`Leave ${conversation.title}?`}
        description={consequence}
        action="Leave"
        open={asking}
        busy={leave.isPending}
        onConfirm={() =>
          leave.mutate(undefined, {
            onSuccess: () => void navigate('/', { replace: true }),
            onError: () => setAsking(false),
          })
        }
        onClose={() => setAsking(false)}
      />
    </>
  )
}
