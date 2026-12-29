import { cn } from 'cn'
import { Check, CheckCheck, Clock } from 'lucide-react'
import type { Receipt } from './receipt'

const icons = { 'Sending…': Clock, Sent: Check, Delivered: CheckCheck, Seen: CheckCheck }

/** One tick for sent, two for delivered, two blue ones for seen. */
export function ReceiptIcon({ receipt }: { receipt: Receipt }) {
  const Icon = icons[receipt]
  return (
    <span title={receipt} className={cn(receipt === 'Seen' && 'text-seen')}>
      <Icon aria-hidden className={receipt === 'Sending…' ? 'size-3' : 'size-4'} />
      <span className="sr-only">{receipt}</span>
    </span>
  )
}
