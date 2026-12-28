import type { RealtimeChannel } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { joinChannel } from '@/features/realtime/channel'

const SEND_EVERY = 2000
const SHOW_FOR = 4000

/** Who else is typing in a conversation, and a function to say that we are. */
export function useTyping(conversationId: string, userId: string) {
  const [typing, setTyping] = useState<string[]>([])
  const channelRef = useRef<RealtimeChannel | null>(null)
  const lastSent = useRef(0)

  useEffect(() => {
    const timers = new Map<string, ReturnType<typeof setTimeout>>()
    const stop = (id: string) => {
      clearTimeout(timers.get(id))
      timers.delete(id)
      setTyping([...timers.keys()])
    }
    const leave = joinChannel(`typing:${conversationId}`, {
      setup: (channel) =>
        channel
          .on('broadcast', { event: 'typing' }, ({ payload }) => {
            const id: string = payload.user_id
            clearTimeout(timers.get(id))
            timers.set(
              id,
              setTimeout(() => stop(id), SHOW_FOR),
            )
            setTyping([...timers.keys()])
          })
          .on('broadcast', { event: 'stopped' }, ({ payload }) => stop(payload.user_id)),
      onJoined: (channel) => {
        channelRef.current = channel
      },
    })
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      channelRef.current = null
      lastSent.current = 0
      setTyping([])
      leave()
    }
  }, [conversationId])

  const send = useCallback(
    (event: 'typing' | 'stopped') =>
      void channelRef.current?.send({ type: 'broadcast', event, payload: { user_id: userId } }),
    [userId],
  )

  const sendTyping = useCallback(() => {
    if (Date.now() - lastSent.current < SEND_EVERY) return
    lastSent.current = Date.now()
    send('typing')
  }, [send])

  const sendStopped = useCallback(() => {
    if (!lastSent.current) return
    lastSent.current = 0
    send('stopped')
  }, [send])

  return { typing, sendTyping, sendStopped }
}
