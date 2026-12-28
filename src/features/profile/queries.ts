import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { errorMessage } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import type { Profile } from '../../lib/types'
import { useMe } from '../auth/session'

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select()
        .eq('id', userId!)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

type ProfileChanges = Partial<
  Pick<Profile, 'username' | 'display_name' | 'avatar_path' | 'onboarded_at'>
>

export function useUpdateProfile() {
  const me = useMe()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (changes: ProfileChanges) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(changes)
        .eq('id', me.id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (profile) => queryClient.setQueryData(['profile', me.id], profile),
  })
}

export function profileError(error: unknown) {
  if (!error) return ''
  const taken = (error as { code?: string }).code === '23505'
  return taken ? 'That username is taken. Try another one.' : errorMessage(error)
}
