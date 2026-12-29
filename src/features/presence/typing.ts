import { skipToken, useQuery, type QueryClient } from '@tanstack/react-query'

export interface Typist {
  user_id: string
  name: string
}

interface TypingEvent extends Typist {
  conversation_id: string
  typing: boolean
}

/** A bit longer than the time between two events from someone who keeps typing. */
const SHOW_FOR = 4000
const timers = new Map<string, ReturnType<typeof setTimeout>>()

/** Someone else started, is still, or stopped typing. */
export function saveTyping(queryClient: QueryClient, event: TypingEvent) {
  const { conversation_id, user_id, name, typing } = event
  const key = `${conversation_id}:${user_id}`
  clearTimeout(timers.get(key))
  timers.delete(key)
  if (typing) {
    const stop = () => saveTyping(queryClient, { ...event, typing: false })
    timers.set(key, setTimeout(stop, SHOW_FOR))
  }

  queryClient.setQueryData<Typist[]>(['typing', conversation_id], (typists = []) => {
    if (typists.some((typist) => typist.user_id === user_id) === typing) return typists
    if (typing) return [...typists, { user_id, name }]
    return typists.filter((typist) => typist.user_id !== user_id)
  })
}

const nobody: Typist[] = []

/** Who else is typing in a chat. Filled by saveTyping, never fetched. */
export function useTypists(conversationId: string) {
  const { data } = useQuery<Typist[]>({
    queryKey: ['typing', conversationId],
    queryFn: skipToken,
  })
  return data ?? nobody
}

export function describeTyping(names: string[]) {
  if (names.length === 1) return `${names[0]} is typing…`
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`
  return 'Several people are typing…'
}
