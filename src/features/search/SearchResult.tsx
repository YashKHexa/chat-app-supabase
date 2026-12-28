import { Link } from 'react-router'
import type { Database } from '../../lib/database.types'
import { formatListDate } from '../../lib/format'
import type { Conversation } from '../../lib/types'
import { useMe } from '../auth/session'

interface Props {
  result: Database['public']['Functions']['search_messages']['Returns'][number]
  chat: Conversation | undefined
  onOpen: () => void
}

export function SearchResult({ result, chat, onOpen }: Props) {
  const me = useMe()
  const sender = result.sender_id === me.id ? 'You' : (result.sender_name ?? 'Deleted user')

  return (
    <Link
      to={`/c/${result.conversation_id}?m=${result.id}`}
      onClick={onOpen}
      className="block rounded-xl p-3 hover:bg-muted"
    >
      <span className="flex justify-between gap-2 text-sm text-muted-foreground">
        <span className="truncate">
          {sender}
          {chat?.type === 'group' && ` in ${chat.title}`}
          {chat?.type === 'direct' && sender === 'You' && ` to ${chat.title}`}
        </span>
        <time dateTime={result.created_at} className="shrink-0">
          {formatListDate(result.created_at)}
        </time>
      </span>
      <span className="line-clamp-2 break-words">{result.body}</span>
    </Link>
  )
}
