import { useState } from 'react'
import { Button } from '../../components/Button'
import { supabase } from '../../lib/supabase'
import { disablePush } from '../push/push'

export function SignOutButton() {
  const [busy, setBusy] = useState(false)

  async function signOut() {
    setBusy(true)
    // Otherwise this device would keep getting notifications for the account.
    await disablePush().catch(console.error)
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <Button
      variant="danger"
      className="justify-self-start"
      busy={busy}
      onClick={() => void signOut()}
    >
      Sign out
    </Button>
  )
}
