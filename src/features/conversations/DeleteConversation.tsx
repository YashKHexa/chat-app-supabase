import { useState } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import type { Conversation } from '@/lib/types'
import { useDeleteConversation } from './actions'

export function DeleteConversation({ conversation }: { conversation: Conversation }) {
  const remove = useDeleteConversation(conversation.id)
  const [asking, setAsking] = useState(false)
  const { title } = conversation
  const group = conversation.type === 'group'

  return (
    <>
      <Button variant="destructive" className="self-start" onClick={() => setAsking(true)}>
        {group ? 'Delete group' : 'Delete chat'}
      </Button>
      <ConfirmDialog
        title={group ? `Delete ${title}?` : `Delete your chat with ${title}?`}
        description={
          group
            ? 'The group and its messages will be deleted for everyone.'
            : `The messages will be deleted for you. ${title} can still see them.`
        }
        action="Delete"
        open={asking}
        busy={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: () => setAsking(false) })}
        onClose={() => setAsking(false)}
      />
    </>
  )
}
