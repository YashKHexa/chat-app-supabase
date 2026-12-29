import { useState, type FormEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { Logo } from '@/components/Logo'
import { TextField } from '@/components/TextField'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { AvatarPicker } from '@/features/profile/AvatarPicker'
import { useUpdateProfile } from '@/features/profile/queries'
import { UsernameField } from '@/features/profile/UsernameField'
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
    <main className="flex min-h-full flex-col items-center justify-center gap-6 p-4">
      <Logo />
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>Set up your profile</h1>
          </CardTitle>
          <CardDescription>This is what people see when you message them.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit}>
            <FieldGroup>
              <AvatarPicker
                hue={me.hue}
                name={name || '?'}
                path={me.avatar_path}
                folder={me.id}
                onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
              />
              <TextField
                label="Your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
                maxLength={60}
              />
              <UsernameField value={username} onChange={setUsername} error={update.error} />
              <BusyButton type="submit" busy={update.isPending} disabled={!name.trim()}>
                Start chatting
              </BusyButton>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
