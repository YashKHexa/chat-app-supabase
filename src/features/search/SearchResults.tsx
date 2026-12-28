import { useQuery } from '@tanstack/react-query'
import { SearchX } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { LoadError } from '@/components/LoadError'
import { RowSkeletons } from '@/components/RowSkeletons'
import { supabase } from '@/lib/supabase'
import type { Conversation } from '@/lib/types'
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

  if (isPending) return <RowSkeletons label="Searching" avatars={false} />
  if (isError) return <LoadError title="Search failed" onRetry={() => void refetch()} />
  if (!data.length) {
    return (
      <EmptyState
        icon={SearchX}
        title="No matches"
        description={`No messages contain “${query}”. Try fewer or shorter words.`}
      />
    )
  }
  return (
    <ul aria-label="Search results" className="flex flex-col gap-0.5">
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
