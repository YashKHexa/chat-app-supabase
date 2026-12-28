import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { Field } from '../../components/Field'
import { toast } from '../../lib/toast'
import { useMe } from '../auth/session'
import { AvatarPicker } from './AvatarPicker'
import { profileError, useUpdateProfile } from './queries'
import { UsernameField } from './UsernameField'

export function ProfileForm() {
  const me = useMe()
  const update = useUpdateProfile()
  const [name, setName] = useState(me.display_name)
  const [username, setUsername] = useState(me.username)
  const changed = name.trim() !== me.display_name || username !== me.username

  function submit(event: FormEvent) {
    event.preventDefault()
    update.mutate(
      { display_name: name.trim(), username },
      { onSuccess: () => toast('Profile saved') },
    )
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <AvatarPicker
        name={me.display_name}
        path={me.avatar_path}
        folder={me.id}
        onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
      />
      <Field
        label="Your name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        maxLength={60}
      />
      <UsernameField value={username} onChange={setUsername} />
      <ErrorText>{profileError(update.error)}</ErrorText>
      <Button
        type="submit"
        className="justify-self-start"
        busy={update.isPending}
        disabled={!changed || !name.trim()}
      >
        Save profile
      </Button>
    </form>
  )
}
