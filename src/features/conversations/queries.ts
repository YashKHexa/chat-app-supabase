import { useQuery, type QueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Conversation, Member, PersonSummary } from '@/lib/types'

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('list_conversations')
      if (error) throw error
      return data as Conversation[]
    },
  })
}

export function useMembers(conversationId: string) {
  return useQuery({
    queryKey: ['members', conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversation_members')
        .select(
          'user_id, role, joined_at, last_delivered_at, last_read_at, profile:profiles(id, username, display_name, avatar_path, hue)',
        )
        .eq('conversation_id', conversationId)
        .order('joined_at')
      if (error) throw error
      return data as Member[]
    },
  })
}

/** Someone received or read messages. */
export function saveReceipt(
  queryClient: QueryClient,
  conversationId: string,
  receipt: Pick<Member, 'user_id' | 'last_delivered_at' | 'last_read_at'>,
) {
  queryClient.setQueryData<Member[]>(['members', conversationId], (members) =>
    members?.map((member) =>
      member.user_id === receipt.user_id ? { ...member, ...receipt } : member,
    ),
  )
}

export function usePeopleSearch(term: string) {
  return useQuery({
    queryKey: ['people', term],
    enabled: term.length >= 2,
    placeholderData: (previous) => previous,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('search_people', { p_query: term })
      if (error) throw error
      return data as PersonSummary[]
    },
  })
}
