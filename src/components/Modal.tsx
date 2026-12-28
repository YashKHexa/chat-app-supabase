import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'

interface Props {
  title: string
  open: boolean
  onClose: () => void
  children: ReactNode
}

/** On phones it sits at the top, clear of the keyboard. */
export function Modal({ title, open, onClose, children }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex max-h-[85dvh] flex-col max-sm:top-4 max-sm:translate-y-0 sm:max-w-md">
        <DialogHeader className="pr-10">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="-mx-4 -mb-4 min-h-0 overflow-y-auto p-4 pt-1">{children}</div>
      </DialogContent>
    </Dialog>
  )
}
