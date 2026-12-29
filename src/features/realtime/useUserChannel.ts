import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { matchPath, useNavigate } from 'react-router'
import { toast } from '@/components/ui/toast'
import { saveTyping } from '@/features/presence/typing'
import { joinChannel } from './channel'
import { refresh } from './refresh'

/** Keeps the chat list up to date, shows who is typing and reacts to being removed from a group. */
export function useUserChannel(userId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  useEffect(() => {
    // Several events often arrive together, so refresh the list once for all of them.
    let timer: ReturnType<typeof setTimeout> | undefined
    const refreshList = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void refresh(queryClient, ['conversations']), 150)
    }

    const leave = joinChannel(`user:${userId}`, {
      setup: (channel) =>
        channel
          .on('broadcast', { event: 'conversation_changed' }, refreshList)
          .on('broadcast', { event: 'typing' }, ({ payload }) => saveTyping(queryClient, payload))
          .on('broadcast', { event: 'conversation_removed' }, ({ payload }) => {
            const id: string = payload.conversation_id
            const open = matchPath('/c/:id', window.location.pathname)?.params.id
            if (open === id) {
              void navigate('/', { replace: true })
              if (payload.actor_id !== userId) {
                toast.add({ title: 'You are no longer in that group.', type: 'info' })
              }
            }
            queryClient.removeQueries({ queryKey: ['messages', id] })
            queryClient.removeQueries({ queryKey: ['members', id] })
            refreshList()
          }),
      onJoined: refreshList,
    })
    return () => {
      clearTimeout(timer)
      leave()
    }
  }, [userId, queryClient, navigate])
}
