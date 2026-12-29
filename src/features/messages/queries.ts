import { useInfiniteQuery, type InfiniteData, type QueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Message } from '@/lib/types'

const PAGE = 50
export const MESSAGE_COLUMNS =
  'id, conversation_id, sender_id, body, attachments, created_at, edited_at, deleted_at'

type Pages = InfiniteData<Message[], Message | undefined>

/** Newest first, in pages of 50. */
export function useMessages(conversationId: string) {
  return useInfiniteQuery({
    queryKey: ['messages', conversationId],
    initialPageParam: undefined as Message | undefined,
    queryFn: async ({ pageParam: before }) => {
      let query = supabase
        .from('messages')
        .select(MESSAGE_COLUMNS)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(PAGE)
      if (before) {
        // The id breaks ties between messages with the same timestamp.
        query = query.or(
          `created_at.lt."${before.created_at}",and(created_at.eq."${before.created_at}",id.lt.${before.id})`,
        )
      }
      const { data, error } = await query
      if (error) throw error
      return data as unknown as Message[]
    },
    getNextPageParam: (page) => (page.length === PAGE ? page.at(-1) : undefined),
  })
}

/** Adds a message to the cache, or replaces the copy that is already there. */
export function saveMessage(queryClient: QueryClient, message: Message) {
  queryClient.setQueryData<Pages>(['messages', message.conversation_id], (data) => {
    if (!data) return data
    const known = data.pages.some((page) => page.some((m) => m.id === message.id))
    // Changed but not loaded: further back in the history, or from before the chat was deleted.
    if (!known && (message.edited_at || message.deleted_at)) return data
    const pages = known
      ? data.pages.map((page) => page.map((m) => (m.id === message.id ? message : m)))
      : data.pages.map((page, i) =>
          i === 0
            ? [message, ...page].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
            : page,
        )
    return { ...data, pages }
  })
}

/** All loaded messages in reading order, without duplicates where pages overlap. */
export function oldestFirst(data: Pages | undefined): Message[] {
  const byId = new Map(data?.pages.flat().map((message) => [message.id, message]))
  return [...byId.values()].reverse()
}

/** Two messages from the same person in the same minute. */
export const isSameBurst = (a: Message, b: Message) =>
  a.sender_id === b.sender_id && a.created_at.slice(0, 16) === b.created_at.slice(0, 16)
