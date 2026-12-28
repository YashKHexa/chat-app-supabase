import { Spinner } from './ui/spinner'

export function PageLoading({ label = 'Loading Konvo' }: { label?: string }) {
  return (
    <div className="grid h-full place-items-center text-muted-foreground">
      <Spinner aria-label={label} className="size-6" />
    </div>
  )
}
