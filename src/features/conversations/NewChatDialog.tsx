import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog } from '../../components/Dialog'
import { useStartDirectChat } from './actions'
import { NewGroupForm } from './NewGroupForm'
import { PeoplePicker } from './PeoplePicker'

const tabs = { direct: 'One person', group: 'Group' }

export function NewChatDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<keyof typeof tabs>('direct')
  const navigate = useNavigate()
  const start = useStartDirectChat()

  const open = (id: string) => {
    onClose()
    void navigate(`/c/${id}`)
  }

  return (
    <Dialog title="New chat" onClose={onClose}>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {(['direct', 'group'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className="h-10 rounded-lg font-medium text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            {tabs[value]}
          </button>
        ))}
      </div>
      {tab === 'direct' ? (
        <PeoplePicker
          disabled={start.isPending}
          onPick={(person) => start.mutate(person.id, { onSuccess: open })}
        />
      ) : (
        <NewGroupForm onCreated={open} />
      )}
    </Dialog>
  )
}
