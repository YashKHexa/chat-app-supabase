import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { errorMessage } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { toast } from '../../lib/toast'
import { NewPasswordField } from '../auth/NewPasswordField'

export function PasswordForm() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const password = String(new FormData(form).get('password'))
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(errorMessage(error))
    } else {
      form.reset()
      await supabase.auth.signOut({ scope: 'others' })
      toast('Password saved. Your other devices have been signed out.')
    }
    setBusy(false)
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      <NewPasswordField label="New password" />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" variant="secondary" className="justify-self-start" busy={busy}>
        Save password
      </Button>
    </form>
  )
}
