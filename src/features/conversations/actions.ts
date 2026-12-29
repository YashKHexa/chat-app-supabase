import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { errorMessage } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import { toast } from '@/components/ui/toast'
import type { MemberRole } from '@/lib/types'

/** Runs a change, shows any error, then refreshes the chat list and members. */
function useAction<Input, Output>(run: (input: Input) => Promise<Output>, onSuccess?: () => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: run,
    onSuccess,
    onError: (error) => toast.add({ title: errorMessage(error), type: 'error' }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['conversations'] }),
        queryClient.invalidateQueries({ queryKey: ['members'] }),
      ]),
  })
}

export const useStartDirectChat = () =>
  useAction(async (userId: string) => {
    const { data, error } = await supabase.rpc('create_direct_conversation', { p_user_id: userId })
    if (error) throw error
    return data
  })

export const useCreateGroup = () =>
  useAction(async ({ title, userIds }: { title: string; userIds: string[] }) => {
    const { data, error } = await supabase.rpc('create_group', {
      p_title: title,
      p_user_ids: userIds,
    })
    if (error) throw error
    return data
  })

export const useUpdateGroup = (conversationId: string) =>
  useAction(async (changes: { title?: string; avatar_path?: string }) => {
    const { error } = await supabase.from('conversations').update(changes).eq('id', conversationId)
    if (error) throw error
  })

export const useSetMuted = (conversationId: string, userId: string) =>
  useAction(async (muted: boolean) => {
    const { error } = await supabase
      .from('conversation_members')
      .update({ muted })
      .eq('conversation_id', conversationId)
      .eq('user_id', userId)
    if (error) throw error
  })

export const useAddMember = (conversationId: string) =>
  useAction(async (userId: string) => {
    const { error } = await supabase.rpc('add_group_members', {
      p_conversation_id: conversationId,
      p_user_ids: [userId],
    })
    if (error) throw error
  })

export const useRemoveMember = (conversationId: string) =>
  useAction(async (userId: string) => {
    const { error } = await supabase.rpc('remove_group_member', {
      p_conversation_id: conversationId,
      p_user_id: userId,
    })
    if (error) throw error
  })

export const useSetRole = (conversationId: string) =>
  useAction(async ({ userId, role }: { userId: string; role: MemberRole }) => {
    const { error } = await supabase.rpc('set_member_role', {
      p_conversation_id: conversationId,
      p_user_id: userId,
      p_role: role,
    })
    if (error) throw error
  })

export const useLeaveGroup = (conversationId: string) =>
  useAction(async () => {
    const { error } = await supabase.rpc('leave_group', { p_conversation_id: conversationId })
    if (error) throw error
  })

export function useDeleteConversation(conversationId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useAction(
    async () => {
      const { error } = await supabase.rpc('delete_conversation', {
        p_conversation_id: conversationId,
      })
      if (error) throw error
    },
    () => {
      // Leave before the list refreshes, or the page would say the chat does not exist.
      void navigate('/', { replace: true })
      queryClient.removeQueries({ queryKey: ['messages', conversationId] })
      queryClient.removeQueries({ queryKey: ['outbox', conversationId] })
    },
  )
}
