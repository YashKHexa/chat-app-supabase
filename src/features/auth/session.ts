import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { Profile } from '../../lib/types'

/** Undefined while loading, null when signed out. */
export const SessionContext = createContext<Session | null | undefined>(undefined)
export const useSession = () => useContext(SessionContext)

export const ProfileContext = createContext<Profile | null>(null)

/** The signed-in user's profile. Only works below RequireProfile, which loads it first. */
export function useMe() {
  const profile = useContext(ProfileContext)
  if (!profile) throw new Error('useMe must be used inside RequireProfile')
  return profile
}
