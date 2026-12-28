import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { Conversation, Message } from '../../lib/types'

/** Marks messages as read, but only while the person is actually looking at the chat. */
export function useMarkRead(conversation: Conversation, newest: Message | undefined) {
  const { id, unread_count: unread } = conversation
  const upTo = newest?.created_at

  useEffect(() => {
    if (!upTo || !unread) return
    const mark = () => {
      if (!document.hasFocus()) return
      void supabase.rpc('mark_read', { p_conversation_id: id, p_up_to: upTo }).then()
    }
    mark()
    window.addEventListener('focus', mark)
    return () => window.removeEventListener('focus', mark)
  }, [id, upTo, unread])
}
