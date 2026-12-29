import type { Member, Message } from '@/lib/types'

export type Receipt = 'Sending…' | 'Sent' | 'Delivered' | 'Seen'

/** How far a message got. In a group, that is as far as it got with everyone. */
export function receiptOf(
  { sender_id, created_at }: Message,
  people: Map<string, Member>,
): Receipt {
  // People who joined later were not sent this message.
  const others = [...people.values()].filter(
    (member) => member.user_id !== sender_id && member.joined_at <= created_at,
  )
  if (!others.length) return 'Sent'
  if (others.every((member) => member.last_read_at >= created_at)) return 'Seen'
  const reached = ({ last_delivered_at, last_read_at }: Member) =>
    last_delivered_at >= created_at || last_read_at >= created_at
  return others.every(reached) ? 'Delivered' : 'Sent'
}
