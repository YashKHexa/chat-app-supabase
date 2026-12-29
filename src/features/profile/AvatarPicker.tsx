import { useRef, useState, type ChangeEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { toast } from '@/components/ui/toast'
import { UserAvatar } from '@/components/UserAvatar'
import { replaceAvatar } from './avatar'

interface Props {
  hue: number | null
  name: string
  path: string | null
  folder: string
  group?: boolean
  onSave: (path: string) => Promise<unknown>
}

export function AvatarPicker({ hue, name, path, folder, group, onSave }: Props) {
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
      toast.add({ title: 'That picture could not be saved. Try a JPG or PNG.', type: 'error' })
    }
    setBusy(false)
  }

  return (
    <div className="flex items-center gap-4">
      <UserAvatar hue={hue} name={name} path={path} size="lg" group={group} />
      <BusyButton variant="outline" busy={busy} onClick={() => input.current?.click()}>
        {path ? 'Change picture' : 'Add a picture'}
      </BusyButton>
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
