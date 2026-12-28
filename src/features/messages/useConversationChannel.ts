import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Message } from '@/lib/types'
import { joinChannel } from '@/features/realtime/channel'
import { saveMessage } from './queries'

/** Live messages and member changes for the open conversation. */
export function useConversationChannel(conversationId: string) {
  const queryClient = useQueryClient()
  useEffect(() => {
    const refresh = (key: string) =>
      void queryClient.invalidateQueries({ queryKey: [key, conversationId] })
    const save = ({ payload }: { payload: unknown }) => saveMessage(queryClient, payload as Message)

    return joinChannel(`conversation:${conversationId}`, {
      setup: (channel) =>
        channel
          .on('broadcast', { event: 'message_created' }, save)
          .on('broadcast', { event: 'message_updated' }, save)
          .on('broadcast', { event: 'members_changed' }, () => refresh('members')),
      // Fetch whatever was sent, edited or deleted while we were not connected.
      onJoined: () => {
        refresh('messages')
        refresh('members')
      },
    })
  }, [conversationId, queryClient])
}
