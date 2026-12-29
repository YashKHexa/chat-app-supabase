import { useState, type FormEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { TextField } from '@/components/TextField'
import { FieldGroup } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import { useMe } from '@/features/auth/session'
import { AvatarPicker } from './AvatarPicker'
import { useUpdateProfile } from './queries'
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
      { onSuccess: () => toast.add({ title: 'Profile saved', type: 'success' }) },
    )
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <AvatarPicker
          hue={me.hue}
          name={me.display_name}
          path={me.avatar_path}
          folder={me.id}
          onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
        />
        <TextField
          label="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={60}
        />
        <UsernameField value={username} onChange={setUsername} error={update.error} />
        <BusyButton
          type="submit"
          className="self-start"
          busy={update.isPending}
          disabled={!changed || !name.trim()}
        >
          Save profile
        </BusyButton>
      </FieldGroup>
    </form>
  )
}
