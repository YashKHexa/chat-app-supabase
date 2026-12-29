import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { saveReceipt } from '@/features/conversations/queries'
import type { Member, Message } from '@/lib/types'
import { joinChannel } from '@/features/realtime/channel'
import { refresh } from '@/features/realtime/refresh'
import { saveMessage } from './queries'

/** Live messages and member changes for the open conversation. */
export function useConversationChannel(conversationId: string) {
  const queryClient = useQueryClient()
  useEffect(() => {
    const messages = ['messages', conversationId]
    const members = ['members', conversationId]
    const save = ({ payload }: { payload: unknown }) => {
      saveMessage(queryClient, payload as Message)
      // The answer to a running fetch would replace the list, perhaps without this message.
      if (queryClient.isFetching({ queryKey: messages })) void refresh(queryClient, messages)
    }
    const receipt = ({ payload }: { payload: unknown }) => {
      saveReceipt(queryClient, conversationId, payload as Member)
      if (queryClient.isFetching({ queryKey: members })) void refresh(queryClient, members)
    }

    return joinChannel(`conversation:${conversationId}`, {
      setup: (channel) =>
        channel
          .on('broadcast', { event: 'message_created' }, save)
          .on('broadcast', { event: 'message_updated' }, save)
          .on('broadcast', { event: 'receipt' }, receipt)
          .on('broadcast', { event: 'members_changed' }, () => void refresh(queryClient, members)),
      // Fetch whatever was sent, edited or deleted while we were not connected.
      onJoined: () => {
        void refresh(queryClient, messages)
        void refresh(queryClient, members)
      },
    })
  }, [conversationId, queryClient])
}
