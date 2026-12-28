import { useNavigate } from 'react-router'
import { Modal } from '@/components/Modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStartDirectChat } from './actions'
import { NewGroupForm } from './NewGroupForm'
import { PeoplePicker } from './PeoplePicker'

export function NewChatDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const start = useStartDirectChat()

  const openChat = (id: string) => {
    onClose()
    void navigate(`/c/${id}`)
  }

  return (
    <Modal title="New chat" open={open} onClose={onClose}>
      <Tabs defaultValue="direct" className="gap-4">
        <TabsList className="w-full">
          <TabsTrigger value="direct">One person</TabsTrigger>
          <TabsTrigger value="group">Group</TabsTrigger>
        </TabsList>
        <TabsContent value="direct">
          <PeoplePicker
            autoFocus
            disabled={start.isPending}
            onPick={(person) => start.mutate(person.id, { onSuccess: openChat })}
          />
        </TabsContent>
        <TabsContent value="group">
          <NewGroupForm onCreated={openChat} />
        </TabsContent>
      </Tabs>
    </Modal>
  )
}
