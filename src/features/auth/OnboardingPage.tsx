import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { Field } from '../../components/Field'
import { AvatarPicker } from '../profile/AvatarPicker'
import { profileError, useUpdateProfile } from '../profile/queries'
import { UsernameField } from '../profile/UsernameField'
import { useMe } from './session'

export function OnboardingPage() {
  const me = useMe()
  const update = useUpdateProfile()
  const [name, setName] = useState(me.display_name === 'New user' ? '' : me.display_name)
  const [username, setUsername] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    update.mutate({
      username,
      display_name: name.trim(),
      onboarded_at: new Date().toISOString(),
    })
  }

  return (
    <main className="grid min-h-full place-items-center p-4">
      <form onSubmit={submit} className="grid w-full max-w-sm gap-5">
        <div>
          <h1 className="text-xl font-semibold">Set up your profile</h1>
          <p className="mt-1 text-muted-foreground">This is what people see when you message them.</p>
        </div>
        <AvatarPicker
          name={name || '?'}
          path={me.avatar_path}
          folder={me.id}
          onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
        />
        <Field
          label="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
          maxLength={60}
        />
        <UsernameField value={username} onChange={setUsername} />
        <ErrorText>{profileError(update.error)}</ErrorText>
        <Button type="submit" busy={update.isPending} disabled={!name.trim()}>
          Start chatting
        </Button>
      </form>
    </main>
  )
}
