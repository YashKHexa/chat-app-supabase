import { cn } from 'cn'
import { useMemo, useState } from 'react'
import { useMe } from '@/features/auth/session'
import { useMembers } from '@/features/conversations/queries'
import { TypingStatus } from '@/features/presence/TypingStatus'
import { useTyping } from '@/features/presence/useTyping'
import { hueStyle } from '@/lib/hue'
import type { Conversation } from '@/lib/types'
import { addFiles } from './attachments/files'
import { Composer } from './Composer'
import { MessageList } from './MessageList'
import { OutgoingItem } from './OutgoingItem'
import { ThreadHeader } from './ThreadHeader'
import { useConversationChannel } from './useConversationChannel'
import { useOutbox } from './useOutbox'

export function Thread({ conversation }: { conversation: Conversation }) {
  const me = useMe()
  const [files, setFiles] = useState<File[]>([])
  const { data: members } = useMembers(conversation.id)
  const { typing, sendTyping, sendStopped } = useTyping(conversation.id, me.id)
  const { outgoing, send, retry, discard } = useOutbox(conversation.id)
  useConversationChannel(conversation.id)

  const people = useMemo(
    () => new Map(members?.map((member) => [member.user_id, member.profile])),
    [members],
  )

  return (
    <section
      aria-label={conversation.title}
      style={hueStyle(conversation.hue)}
      className={cn('flex h-full flex-col', conversation.hue != null && 'bg-chat')}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        setFiles(addFiles(files, event.dataTransfer.files))
      }}
    >
      <ThreadHeader conversation={conversation} memberCount={members?.length} />
      <div className="min-h-0 flex-1">
        <MessageList conversation={conversation} people={people} outgoingCount={outgoing.length}>
          {outgoing.map((item) => (
            <OutgoingItem
              key={item.id}
              item={item}
              onRetry={() => retry(item)}
              onDiscard={() => discard(item)}
            />
          ))}
        </MessageList>
      </div>
      <TypingStatus names={typing.flatMap((id) => people.get(id)?.display_name ?? [])} />
      <Composer
        files={files}
        setFiles={setFiles}
        onSend={send}
        onTyping={sendTyping}
        onStopped={sendStopped}
      />
    </section>
  )
}
