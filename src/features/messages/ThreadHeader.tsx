import { ArrowLeft, Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar } from '../../components/Avatar'
import { IconButton } from '../../components/IconButton'
import { formatLastSeen } from '../../lib/format'
import type { Conversation } from '../../lib/types'
import { ConversationDialog } from '../conversations/ConversationDialog'
import { useOnlineUsers } from '../presence/online'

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
    <header className="flex items-center gap-3 border-b border-line bg-surface p-2 md:pl-4">
      <IconButton label="Back to chats" className="md:hidden" onClick={() => void navigate('/')}>
        <ArrowLeft className="size-5" />
      </IconButton>
      <Avatar name={title} path={conversation.avatar_path} online={isOnline} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">{title}</h2>
        <p className="truncate text-sm text-muted">{status}</p>
      </div>
      <IconButton label="Chat details" onClick={() => setShowDetails(true)}>
        <Info className="size-5" />
      </IconButton>
      {showDetails && (
        <ConversationDialog conversation={conversation} onClose={() => setShowDetails(false)} />
      )}
    </header>
  )
}
