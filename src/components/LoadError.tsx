import { Button } from './Button'

export function LoadError({ children, onRetry }: { children: string; onRetry: () => void }) {
  return (
    <div className="grid justify-items-center gap-3 p-6 text-center">
      <p>{children}</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
