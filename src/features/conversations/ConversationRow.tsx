import { BellOff } from 'lucide-react'
import { NavLink } from 'react-router'
import { Avatar } from '../../components/Avatar'
import { formatListDate } from '../../lib/format'
import type { Conversation } from '../../lib/types'
import { useMe } from '../auth/session'
import { useOnlineUsers } from '../presence/online'
import { preview } from './preview'
import { UnreadBadge } from './UnreadBadge'

export function ConversationRow({ conversation }: { conversation: Conversation }) {
  const me = useMe()
  const online = useOnlineUsers()
  const { title, unread_count: unread, other_user_id: other } = conversation

  return (
    <NavLink
      to={`/c/${conversation.id}`}
      className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-muted aria-[current=page]:bg-muted"
    >
      <Avatar
        name={title}
        path={conversation.avatar_path}
        online={!!other && online.has(other)}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className={`flex-1 truncate ${unread ? 'font-semibold' : 'font-medium'}`}>
            {title}
          </span>
          <time dateTime={conversation.last_message_at} className="shrink-0 text-xs text-muted-foreground">
            {formatListDate(conversation.last_message_at)}
          </time>
        </span>
        <span className="flex items-center gap-2 text-sm">
          <span className={`flex-1 truncate ${unread ? '' : 'text-muted-foreground'}`}>
            {preview(conversation, me.id)}
          </span>
          {conversation.muted && <BellOff className="size-4 text-muted-foreground" aria-label="Muted" />}
          <UnreadBadge count={unread} muted={conversation.muted} />
        </span>
      </span>
    </NavLink>
  )
}
