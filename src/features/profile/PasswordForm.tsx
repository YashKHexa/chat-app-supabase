import { useState, type FormEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FieldGroup } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import { NewPasswordField } from '@/features/auth/NewPasswordField'
import { errorMessage } from '@/lib/errors'
import { supabase } from '@/lib/supabase'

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
      toast.add({
        title: 'Password saved',
        description: 'Your other devices have been signed out.',
        type: 'success',
      })
    }
    setBusy(false)
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <FieldGroup>
        <NewPasswordField label="New password" />
        <ErrorAlert>{error}</ErrorAlert>
        <BusyButton type="submit" variant="outline" className="self-start" busy={busy}>
          Save password
        </BusyButton>
      </FieldGroup>
    </form>
  )
}
