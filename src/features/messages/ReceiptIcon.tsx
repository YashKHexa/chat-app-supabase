import { cn } from 'cn'
import { Check, CheckCheck } from 'lucide-react'
import type { Receipt } from './receipt'

/** One tick for sent, two for delivered, two coloured ones for seen. */
export function ReceiptIcon({ receipt }: { receipt: Receipt }) {
  const Icon = receipt === 'Sent' ? Check : CheckCheck
  return (
    <span title={receipt} className={cn('ml-1', receipt === 'Seen' && 'text-ring')}>
      <Icon aria-hidden className="size-4" />
      <span className="sr-only">{receipt}</span>
    </span>
  )
}
