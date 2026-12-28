import { Avatar } from '../../components/Avatar'
import { Dialog } from '../../components/Dialog'
import type { Conversation } from '../../lib/types'
import { GroupHeader } from './GroupHeader'
import { GroupMembers } from './GroupMembers'
import { LeaveGroup } from './LeaveGroup'
import { MuteToggle } from './MuteToggle'

interface Props {
  conversation: Conversation
  onClose: () => void
}

export function ConversationDialog({ conversation, onClose }: Props) {
  if (conversation.type === 'group') {
    return (
      <Dialog title="Group details" onClose={onClose}>
        <div className="grid gap-6">
          <GroupHeader conversation={conversation} />
          <MuteToggle conversation={conversation} />
          <GroupMembers conversation={conversation} />
          <LeaveGroup conversation={conversation} />
        </div>
      </Dialog>
    )
  }
  return (
    <Dialog title={conversation.title} onClose={onClose}>
      <div className="grid gap-6">
        <div className="flex items-center gap-4">
          <Avatar name={conversation.title} path={conversation.avatar_path} size="lg" />
          {conversation.other_username && (
            <p className="text-muted-foreground">@{conversation.other_username}</p>
          )}
        </div>
        <MuteToggle conversation={conversation} />
      </div>
    </Dialog>
  )
}
