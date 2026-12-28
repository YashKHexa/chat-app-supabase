import { useState } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { toast } from '@/components/ui/toast'
import { errorMessage } from '@/lib/errors'
import { supabase } from '@/lib/supabase'
import { GoogleLogo } from './GoogleLogo'

export function GoogleButton() {
  const [busy, setBusy] = useState(false)

  async function signIn() {
    setBusy(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      toast.add({ title: errorMessage(error), type: 'error' })
      setBusy(false)
    }
  }

  return (
    <BusyButton variant="outline" busy={busy} onClick={() => void signIn()}>
      {!busy && <GoogleLogo />}
      Continue with Google
    </BusyButton>
  )
}
