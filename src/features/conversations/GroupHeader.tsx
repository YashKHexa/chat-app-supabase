import { useState, type FormEvent } from 'react'
import { BusyButton } from '@/components/BusyButton'
import { TextField } from '@/components/TextField'
import { toast } from '@/components/ui/toast'
import { UserAvatar } from '@/components/UserAvatar'
import { AvatarPicker } from '@/features/profile/AvatarPicker'
import type { Conversation } from '@/lib/types'
import { useUpdateGroup } from './actions'

/** Name and picture. Admins can change both. */
export function GroupHeader({ conversation }: { conversation: Conversation }) {
  const update = useUpdateGroup(conversation.id)
  const [title, setTitle] = useState(conversation.title)
  const changed = !!title.trim() && title.trim() !== conversation.title

  if (conversation.my_role === 'member') {
    return (
      <div className="flex items-center gap-4">
        <UserAvatar
          hue={conversation.hue}
          name={conversation.title}
          path={conversation.avatar_path}
          size="lg"
          group
        />
        <p className="min-w-0 text-base font-medium break-words">{conversation.title}</p>
      </div>
    )
  }

  function rename(event: FormEvent) {
    event.preventDefault()
    update.mutate(
      { title: title.trim() },
      { onSuccess: () => toast.add({ title: 'Group renamed', type: 'success' }) },
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <AvatarPicker
        hue={conversation.hue}
        name={conversation.title}
        path={conversation.avatar_path}
        folder={`groups/${conversation.id}`}
        group
        onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
      />
      <form onSubmit={rename} className="flex items-end gap-2">
        <TextField
          label="Group name"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={80}
        />
        <BusyButton type="submit" variant="outline" busy={update.isPending} disabled={!changed}>
          Save
        </BusyButton>
      </form>
    </div>
  )
}
