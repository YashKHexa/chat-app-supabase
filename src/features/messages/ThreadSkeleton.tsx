import { cn } from 'cn'
import { Skeleton } from '@/components/ui/skeleton'

const widths = ['w-56', 'w-40', 'w-64', 'w-32', 'w-52']

export function ThreadSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading messages"
      className="mx-auto flex h-full w-full max-w-4xl flex-col justify-end gap-3 p-4"
    >
      {widths.map((width, i) => (
        <Skeleton
          key={width}
          className={cn('h-10 max-w-4/5 rounded-2xl', width, i % 2 === 1 && 'self-end')}
        />
      ))}
    </div>
  )
}
