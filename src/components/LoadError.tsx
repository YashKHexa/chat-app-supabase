import { CloudOff } from 'lucide-react'
import { EmptyState } from './EmptyState'
import { Button } from './ui/button'

export function LoadError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex">
      <EmptyState icon={CloudOff} title={title} description="Check your connection and try again.">
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </EmptyState>
    </div>
  )
}
