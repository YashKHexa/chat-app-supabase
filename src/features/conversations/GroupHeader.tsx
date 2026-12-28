import { useState, type FormEvent } from 'react'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { toast } from '../../lib/toast'
import type { Conversation } from '../../lib/types'
import { AvatarPicker } from '../profile/AvatarPicker'
import { useUpdateGroup } from './actions'

/** Name and picture. Admins can change both. */
export function GroupHeader({ conversation }: { conversation: Conversation }) {
  const update = useUpdateGroup(conversation.id)
  const [title, setTitle] = useState(conversation.title)

  if (conversation.my_role === 'member') {
    return (
      <div className="flex items-center gap-4">
        <Avatar name={conversation.title} path={conversation.avatar_path} size="lg" />
        <p className="text-lg font-medium">{conversation.title}</p>
      </div>
    )
  }

  function rename(event: FormEvent) {
    event.preventDefault()
    update.mutate({ title: title.trim() }, { onSuccess: () => toast('Group renamed') })
  }

  return (
    <div className="grid gap-4">
      <AvatarPicker
        name={conversation.title}
        path={conversation.avatar_path}
        folder={`groups/${conversation.id}`}
        onSave={(avatar_path) => update.mutateAsync({ avatar_path })}
      />
      <form onSubmit={rename} className="grid grid-cols-[1fr_auto] items-end gap-2">
        <Field
          label="Group name"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={80}
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={!title.trim() || title.trim() === conversation.title || update.isPending}
        >
          Save
        </Button>
      </form>
    </div>
  )
}
