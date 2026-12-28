import { useQuery } from '@tanstack/react-query'
import { LoadError } from '../../components/LoadError'
import { Spinner } from '../../components/Spinner'
import { supabase } from '../../lib/supabase'
import type { Conversation } from '../../lib/types'
import { SearchResult } from './SearchResult'

interface Props {
  query: string
  conversations: Conversation[]
  onOpen: () => void
}

export function SearchResults({ query, conversations, onOpen }: Props) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('search_messages', { p_query: query })
      if (error) throw error
      return data
    },
  })

  if (isPending) return <Spinner label="Searching" />
  if (isError) return <LoadError onRetry={() => void refetch()}>Search failed.</LoadError>
  if (!data.length) return <p className="p-4 text-muted-foreground">No messages match “{query}”.</p>

  return (
    <ul aria-label="Search results" className="px-2">
      {data.map((result) => (
        <li key={result.id}>
          <SearchResult
            result={result}
            chat={conversations.find((c) => c.id === result.conversation_id)}
            onOpen={onOpen}
          />
        </li>
      ))}
    </ul>
  )
}
