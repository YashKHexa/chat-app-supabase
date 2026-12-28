import { useMutation, useQueryClient } from '@tanstack/react-query'
import { errorMessage } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import { toast } from '@/components/ui/toast'
import type { Message } from '@/lib/types'
import { saveMessage } from './queries'

export function useEditMessage(message: Message) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: string) => {
      const { error } = await supabase.rpc('edit_message', {
        p_message_id: message.id,
        p_body: body,
      })
      if (error) throw error
    },
    onSuccess: (_result, body) =>
      saveMessage(queryClient, { ...message, body, edited_at: new Date().toISOString() }),
    onError: (error) => toast.add({ title: errorMessage(error), type: 'error' }),
  })
}

export function useDeleteMessage(message: Message) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc('delete_message', { p_message_id: message.id })
      if (error) throw error
      const paths = message.attachments.map((attachment) => attachment.path)
      if (paths.length) await supabase.storage.from('chat-attachments').remove(paths)
    },
    onSuccess: () =>
      saveMessage(queryClient, {
        ...message,
        body: '',
        attachments: [],
        deleted_at: new Date().toISOString(),
      }),
    onError: (error) => toast.add({ title: errorMessage(error), type: 'error' }),
  })
}
