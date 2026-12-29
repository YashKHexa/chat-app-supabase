import { formatTime } from '@/lib/format'
import type { Receipt } from './receipt'
import { ReceiptIcon } from './ReceiptIcon'

interface Props {
  time: string
  edited?: boolean
  /** Only for your own messages. */
  receipt?: Receipt
}

/** When a message was sent, and how far it got. */
export function MessageMeta({ time, edited, receipt }: Props) {
  return (
    <span className="flex h-4 items-center gap-1 text-xs whitespace-nowrap tabular-nums">
      {edited && <span>Edited</span>}
      <time dateTime={time}>{formatTime(time)}</time>
      {receipt && <ReceiptIcon receipt={receipt} />}
    </span>
  )
}
