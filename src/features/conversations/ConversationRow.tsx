import { cn } from 'cn'
import { BellOff } from 'lucide-react'
import { NavLink, useMatch } from 'react-router'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { UserAvatar } from '@/components/UserAvatar'
import { useMe } from '@/features/auth/session'
import { useOnlineUsers } from '@/features/presence/online'
import { useTypists } from '@/features/presence/typing'
import { formatListDate } from '@/lib/format'
import type { Conversation } from '@/lib/types'
import { preview } from './preview'
import { TypingPreview } from './TypingPreview'
import { UnreadBadge } from './UnreadBadge'

export function ConversationRow({ conversation }: { conversation: Conversation }) {
  const me = useMe()
  const online = useOnlineUsers()
  const typists = useTypists(conversation.id)
  const isOpen = useMatch(`/c/${conversation.id}`)
  const { title, muted, unread_count: unread, other_user_id: other } = conversation

  return (
    <Item
      render={<NavLink to={`/c/${conversation.id}`} />}
      className="aria-[current=page]:bg-primary/15"
    >
      <ItemMedia>
        <UserAvatar
          hue={conversation.hue}
          name={title}
          path={conversation.avatar_path}
          online={!!other && online.has(other)}
          group={conversation.type === 'group'}
        />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">
          <span className={cn('flex-1 truncate', unread && 'font-semibold')}>{title}</span>
          <time
            dateTime={conversation.last_message_at}
            className="text-xs font-normal text-muted-foreground tabular-nums"
          >
            {formatListDate(conversation.last_message_at)}
          </time>
        </ItemTitle>
        <div className="flex items-center gap-2">
          <ItemDescription className={cn('line-clamp-1 flex-1', unread && 'text-foreground')}>
            {typists.length > 0 && !isOpen ? (
              <TypingPreview typists={typists} group={conversation.type === 'group'} />
            ) : (
              preview(conversation, me.id)
            )}
          </ItemDescription>
          {muted && <BellOff className="size-4 text-muted-foreground" aria-label="Muted" />}
          <UnreadBadge count={unread} muted={muted} />
        </div>
      </ItemContent>
    </Item>
  )
}
