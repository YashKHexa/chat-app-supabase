import { Modal } from '@/components/Modal'
import type { Conversation } from '@/lib/types'
import { DirectDetails } from './DirectDetails'
import { GroupDetails } from './GroupDetails'

interface Props {
  conversation: Conversation
  open: boolean
  onClose: () => void
}

export function ConversationDialog({ conversation, open, onClose }: Props) {
  const group = conversation.type === 'group'
  return (
    <Modal title={group ? 'Group details' : 'Chat details'} open={open} onClose={onClose}>
      {group ? (
        <GroupDetails conversation={conversation} />
      ) : (
        <DirectDetails conversation={conversation} />
      )}
    </Modal>
  )
}
