import { useRef, useState, type ChangeEvent } from 'react'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { toast } from '../../lib/toast'
import { replaceAvatar } from './avatar'

interface Props {
  name: string
  path: string | null
  folder: string
  onSave: (path: string) => Promise<unknown>
}

export function AvatarPicker({ name, path, folder, onSave }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      await replaceAvatar(folder, file, path, onSave)
    } catch (error) {
      console.error(error)
      toast('That picture could not be saved. Try a JPG or PNG.')
    }
    setBusy(false)
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar name={name} path={path} size="lg" />
      <Button variant="secondary" busy={busy} onClick={() => input.current?.click()}>
        {path ? 'Change picture' : 'Add a picture'}
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Choose a picture"
        className="hidden"
        onChange={(event) => void pick(event)}
      />
    </div>
  )
}
