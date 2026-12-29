import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Conversation } from '@/lib/types'

/** Tells the senders of new messages that they have arrived, even if no chat is open. */
export function useMarkDelivered(conversations: Conversation[] | undefined) {
  const newest = conversations
    ?.filter((conversation) => conversation.unread_count)
    .map((conversation) => conversation.last_message_at)
    .sort()
    .at(-1)

  useEffect(() => {
    if (newest) void supabase.rpc('mark_delivered').then()
  }, [newest])
}
