import type { Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { SessionContext } from './session'

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const lastUser = useRef<string | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      // Never show one person's cached chats to the next person who signs in.
      if (lastUser.current && lastUser.current !== next?.user.id) queryClient.clear()
      lastUser.current = next?.user.id
      setSession(next)
    })
    return () => data.subscription.unsubscribe()
  }, [queryClient])

  return <SessionContext value={session}>{children}</SessionContext>
}
