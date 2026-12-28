import { useState } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { disablePush } from '@/features/push/push'
import { supabase } from '@/lib/supabase'

export function SignOutButton() {
  const [busy, setBusy] = useState(false)

  async function signOut() {
    setBusy(true)
    // Otherwise this device would keep getting notifications for the account.
    await disablePush().catch(console.error)
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <BusyButton variant="destructive" busy={busy} onClick={() => void signOut()}>
      Sign out
    </BusyButton>
  )
}
