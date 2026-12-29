import { Settings, SquarePen } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { IconButton } from '@/components/IconButton'
import { LoadError } from '@/components/LoadError'
import { RowSkeletons } from '@/components/RowSkeletons'
import { SearchInput } from '@/components/SearchInput'
import { SearchResults } from '@/features/search/SearchResults'
import { useDebounced } from '@/lib/useDebounced'
import { ConversationList } from './ConversationList'
import { NewChatDialog } from './NewChatDialog'
import { useConversations } from './queries'
import { useMarkDelivered } from './useMarkDelivered'
import { useUnreadTitle } from './useUnreadTitle'

export function Sidebar() {
  const navigate = useNavigate()
  const { data: conversations, isPending, refetch } = useConversations()
  const [creating, setCreating] = useState(false)
  const [text, setText] = useState('')
  const query = useDebounced(text.trim())
  useUnreadTitle(conversations)
  useMarkDelivered(conversations)

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 py-2 pr-2 pl-4">
        <img src="/favicon.svg" alt="" className="size-8" />
        <h1 className="flex-1 text-lg font-semibold tracking-tight">Konvo</h1>
        <IconButton label="Settings" onClick={() => void navigate('/settings')}>
          <Settings />
        </IconButton>
        <IconButton label="New chat" onClick={() => setCreating(true)}>
          <SquarePen />
        </IconButton>
      </header>
      <div className="px-3 pb-3">
        <SearchInput label="Search messages" value={text} onChange={setText} />
      </div>
      <nav aria-label="Chats" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-4">
        {isPending ? (
          <RowSkeletons label="Loading chats" count={6} />
        ) : !conversations ? (
          <LoadError title="Your chats could not be loaded" onRetry={() => void refetch()} />
        ) : text && query ? (
          <SearchResults query={query} conversations={conversations} onOpen={() => setText('')} />
        ) : (
          <ConversationList conversations={conversations} onStart={() => setCreating(true)} />
        )}
      </nav>
      <NewChatDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}
