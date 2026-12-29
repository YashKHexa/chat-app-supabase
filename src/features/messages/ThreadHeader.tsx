import { ArrowLeft, Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { IconButton } from '@/components/IconButton'
import { UserAvatar } from '@/components/UserAvatar'
import { ConversationDialog } from '@/features/conversations/ConversationDialog'
import { useOnlineUsers } from '@/features/presence/online'
import { formatLastSeen } from '@/lib/format'
import type { Conversation } from '@/lib/types'

interface Props {
  conversation: Conversation
  memberCount: number | undefined
}

export function ThreadHeader({ conversation, memberCount }: Props) {
  const navigate = useNavigate()
  const online = useOnlineUsers()
  const [showDetails, setShowDetails] = useState(false)
  const { title, other_user_id: other, other_last_seen_at: lastSeen } = conversation
  const isOnline = !!other && online.has(other)

  let status = ''
  if (conversation.type === 'group') {
    if (memberCount) status = memberCount === 1 ? '1 member' : `${memberCount} members`
  } else if (isOnline) status = 'Online'
  else if (lastSeen) status = formatLastSeen(lastSeen)

  return (
    <header className="flex items-center gap-3 border-b bg-card p-2 md:pl-4">
      <IconButton label="Back to chats" className="md:hidden" onClick={() => void navigate('/')}>
        <ArrowLeft />
      </IconButton>
      <UserAvatar
        hue={conversation.hue}
        name={title}
        path={conversation.avatar_path}
        online={isOnline}
        group={conversation.type === 'group'}
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">{title}</h2>
        <p className="min-h-5 truncate text-sm text-muted-foreground">{status}</p>
      </div>
      <IconButton label="Chat details" onClick={() => setShowDetails(true)}>
        <Info />
      </IconButton>
      <ConversationDialog
        conversation={conversation}
        open={showDetails}
        onClose={() => setShowDetails(false)}
      />
    </header>
  )
}
