import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'

/** Keeps the user's "last seen" time current while the app is on screen. */
export function useLastSeen() {
  useEffect(() => {
    const touch = () => void supabase.rpc('touch_last_seen').then()
    const interval = setInterval(() => document.visibilityState === 'visible' && touch(), 60_000)
    document.addEventListener('visibilitychange', touch)
    touch()
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', touch)
    }
  }, [])
}
