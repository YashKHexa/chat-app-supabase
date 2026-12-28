import { Link } from 'react-router'
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { useMe } from '@/features/auth/session'
import type { Database } from '@/lib/database.types'
import { formatListDate } from '@/lib/format'
import type { Conversation } from '@/lib/types'

interface Props {
  result: Database['public']['Functions']['search_messages']['Returns'][number]
  chat: Conversation | undefined
  onOpen: () => void
}

export function SearchResult({ result, chat, onOpen }: Props) {
  const me = useMe()
  const sender = result.sender_id === me.id ? 'You' : (result.sender_name ?? 'Deleted user')

  return (
    <Item
      render={<Link to={`/c/${result.conversation_id}?m=${result.id}`} onClick={onOpen} />}
    >
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">
          <span className="flex-1 truncate">
            {sender}
            {chat?.type === 'group' && ` in ${chat.title}`}
            {chat?.type === 'direct' && sender === 'You' && ` to ${chat.title}`}
          </span>
          <time
            dateTime={result.created_at}
            className="text-xs font-normal text-muted-foreground tabular-nums"
          >
            {formatListDate(result.created_at)}
          </time>
        </ItemTitle>
        <ItemDescription className="break-words">{result.body}</ItemDescription>
      </ItemContent>
    </Item>
  )
}
