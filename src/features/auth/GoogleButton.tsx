import { useState } from 'react'
import { Button } from '../../components/Button'
import { errorMessage } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { toast } from '../../lib/toast'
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
      toast(errorMessage(error))
      setBusy(false)
    }
  }

  return (
    <Button variant="secondary" className="w-full" busy={busy} onClick={() => void signIn()}>
      {!busy && <GoogleLogo />}
      Continue with Google
    </Button>
  )
}
