import { useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'

const SEND_EVERY = 2000

/** Tells the others in a chat that we are typing, or that we stopped. */
export function useSendTyping(conversationId: string) {
  const lastSent = useRef(0)
  // One after the other, so that "stopped" cannot overtake "typing".
  const sending = useRef<PromiseLike<unknown>>(Promise.resolve())

  return useCallback(
    (typing: boolean) => {
      if (typing ? Date.now() - lastSent.current < SEND_EVERY : !lastSent.current) return
      lastSent.current = typing ? Date.now() : 0
      sending.current = sending.current.then(() =>
        supabase.rpc('send_typing', { p_conversation_id: conversationId, p_typing: typing }),
      )
    },
    [conversationId],
  )
}
