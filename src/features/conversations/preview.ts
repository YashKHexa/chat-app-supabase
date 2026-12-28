import type { Conversation } from '../../lib/types'

/** The last message, as one line for the chat list. */
export function preview(conversation: Conversation, myId: string) {
  const { last_message_body: body, last_message_attachments: files } = conversation
  if (body === null) return 'No messages yet'

  let text = body
  if (conversation.last_message_deleted) text = 'Message deleted'
  else if (!body) text = files === 1 ? 'Sent a file' : `Sent ${files} files`

  if (conversation.last_message_sender_id === myId) return `You: ${text}`
  if (conversation.type === 'direct') return text
  return `${conversation.last_message_sender_name ?? 'Deleted user'}: ${text}`
}
