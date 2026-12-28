import { useToast } from '../lib/toast'

export function Toast() {
  const toast = useToast()
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center p-4"
    >
      {toast && <p className="rounded-xl bg-foreground px-4 py-3 text-background shadow-lg">{toast}</p>}
    </div>
  )
}
