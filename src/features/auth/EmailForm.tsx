import { useRef, useState, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { Field } from '../../components/Field'
import { errorMessage } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { Captcha, type CaptchaHandle } from './Captcha'
import { NewPasswordField } from './NewPasswordField'
import { captchaEnabled } from './turnstile'

export function EmailForm({ signup }: { signup: boolean }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string>()
  const captcha = useRef<CaptchaHandle>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const read = (name: string) => String(form.get(name))
    const credentials = { email: read('email').trim(), password: read('password') }

    setBusy(true)
    setError('')
    const { error } = signup
      ? await supabase.auth.signUp({
          ...credentials,
          options: { captchaToken, data: { display_name: read('name').trim() } },
        })
      : await supabase.auth.signInWithPassword({ ...credentials, options: { captchaToken } })
    if (error) {
      setError(errorMessage(error))
      setBusy(false)
      captcha.current?.reset()
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      {signup && <Field label="Your name" name="name" autoComplete="name" required maxLength={60} />}
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      {signup ? (
        <NewPasswordField label="Password" />
      ) : (
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      )}
      <Captcha ref={captcha} onToken={setCaptchaToken} />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" busy={busy} disabled={captchaEnabled && !captchaToken}>
        {signup ? 'Create account' : 'Sign in'}
      </Button>
    </form>
  )
}
