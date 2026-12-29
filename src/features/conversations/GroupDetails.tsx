import { Separator } from '@/components/ui/separator'
import type { Conversation } from '@/lib/types'
import { DeleteConversation } from './DeleteConversation'
import { GroupHeader } from './GroupHeader'
import { GroupMembers } from './GroupMembers'
import { LeaveGroup } from './LeaveGroup'
import { MuteToggle } from './MuteToggle'

export function GroupDetails({ conversation }: { conversation: Conversation }) {
  return (
    <div className="flex flex-col gap-5">
      <GroupHeader conversation={conversation} />
      <MuteToggle conversation={conversation} />
      <Separator />
      <GroupMembers conversation={conversation} />
      <Separator />
      <div className="flex flex-wrap gap-2">
        <LeaveGroup conversation={conversation} />
        {conversation.my_role === 'owner' && <DeleteConversation conversation={conversation} />}
      </div>
    </div>
  )
}
