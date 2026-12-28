import { Settings, SquarePen } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { IconButton } from '../../components/IconButton'
import { LoadError } from '../../components/LoadError'
import { SearchInput } from '../../components/SearchInput'
import { Spinner } from '../../components/Spinner'
import { useDebounced } from '../../lib/useDebounced'
import { SearchResults } from '../search/SearchResults'
import { ConversationList } from './ConversationList'
import { NewChatDialog } from './NewChatDialog'
import { useConversations } from './queries'
import { useUnreadTitle } from './useUnreadTitle'

export function Sidebar() {
  const navigate = useNavigate()
  const { data: conversations, isPending, refetch } = useConversations()
  const [creating, setCreating] = useState(false)
  const [text, setText] = useState('')
  const query = useDebounced(text.trim())
  useUnreadTitle(conversations)

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 py-2 pr-2 pl-4">
        <img src="/favicon.svg" alt="" className="size-8" />
        <h1 className="flex-1 text-lg font-semibold tracking-tight">Konvo</h1>
        <IconButton label="Settings" onClick={() => void navigate('/settings')}>
          <Settings className="size-5" />
        </IconButton>
        <IconButton label="New chat" onClick={() => setCreating(true)}>
          <SquarePen className="size-5" />
        </IconButton>
      </header>
      <div className="px-3 pb-2">
        <SearchInput label="Search messages" value={text} onChange={setText} />
      </div>
      <nav aria-label="Chats" className="min-h-0 flex-1 overflow-y-auto pb-4">
        {isPending ? (
          <Spinner label="Loading chats" />
        ) : !conversations ? (
          <LoadError onRetry={() => void refetch()}>Your chats could not be loaded.</LoadError>
        ) : text && query ? (
          <SearchResults query={query} conversations={conversations} onOpen={() => setText('')} />
        ) : (
          <ConversationList conversations={conversations} onStart={() => setCreating(true)} />
        )}
      </nav>
      {creating && <NewChatDialog onClose={() => setCreating(false)} />}
    </div>
  )
}
