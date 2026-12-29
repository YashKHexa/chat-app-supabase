import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { errorMessage } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import type { Attachment, Message } from '@/lib/types'
import { useMe } from '@/features/auth/session'
import { uploadFile } from './attachments/files'
import { MESSAGE_COLUMNS, saveMessage, useMessages } from './queries'

/** A message that has been written but not confirmed by the server yet. */
export interface Outgoing {
  id: string
  body: string
  files: File[]
  /** Filled in as files finish, so a retry does not upload them again. */
  uploaded: Attachment[]
  createdAt: string
  error?: string
}

const keyOf = (conversationId: string) => ['outbox', conversationId]

function update(
  queryClient: QueryClient,
  conversationId: string,
  change: (list: Outgoing[]) => Outgoing[],
) {
  queryClient.setQueryData<Outgoing[]>(keyOf(conversationId), (list) => change(list ?? []))
}

export function useOutbox(conversationId: string) {
  const me = useMe()
  const queryClient = useQueryClient()
  const { data: outgoing = [] } = useQuery<Outgoing[]>({
    queryKey: keyOf(conversationId),
    queryFn: () => queryClient.getQueryData<Outgoing[]>(keyOf(conversationId)) ?? [],
    staleTime: Infinity,
    gcTime: Infinity,
  })
  // The message itself can arrive before the answer to the request that sent it.
  const { data } = useMessages(conversationId)
  const arrived = ({ id }: Outgoing) => data?.pages.some((page) => page.some((m) => m.id === id))

  const deliver = useCallback(
    async (item: Outgoing) => {
      const patch = (changes: Partial<Outgoing>) =>
        update(queryClient, conversationId, (list) =>
          list.map((o) => (o.id === item.id ? { ...o, ...changes } : o)),
        )
      const uploaded = [...item.uploaded]
      try {
        for (const file of item.files.slice(uploaded.length)) {
          uploaded.push(await uploadFile(conversationId, me.id, file))
        }
        const { data, error } = await supabase
          .from('messages')
          .insert({
            id: item.id,
            conversation_id: conversationId,
            body: item.body,
            attachments: uploaded as never,
          })
          .select(MESSAGE_COLUMNS)
          .single()
        // 23505: an earlier try did arrive, only its answer was lost.
        if (error && error.code !== '23505') throw error
        if (data) saveMessage(queryClient, data as unknown as Message)
        else await queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
        update(queryClient, conversationId, (list) => list.filter((o) => o.id !== item.id))
      } catch (error) {
        console.error(error)
        patch({ uploaded, error: errorMessage(error) })
      }
    },
    [conversationId, me.id, queryClient],
  )

  const send = useCallback(
    (body: string, files: File[]) => {
      const item: Outgoing = {
        id: crypto.randomUUID(),
        body,
        files,
        uploaded: [],
        createdAt: new Date().toISOString(),
      }
      update(queryClient, conversationId, (list) => [...list, item])
      void deliver(item)
    },
    [conversationId, deliver, queryClient],
  )

  const retry = useCallback(
    (item: Outgoing) => {
      const next = { ...item, error: undefined }
      update(queryClient, conversationId, (list) => list.map((o) => (o.id === item.id ? next : o)))
      void deliver(next)
    },
    [conversationId, deliver, queryClient],
  )

  const discard = useCallback(
    (item: Outgoing) =>
      update(queryClient, conversationId, (list) => list.filter((o) => o.id !== item.id)),
    [conversationId, queryClient],
  )

  return { outgoing: outgoing.filter((item) => !arrived(item)), send, retry, discard }
}
