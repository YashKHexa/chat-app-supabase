import { LoadError } from '@/components/LoadError'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'

export function ProfileError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex h-full flex-col items-center justify-center">
      <LoadError title="We could not load your profile" onRetry={onRetry} />
      <Button variant="link" onClick={() => void supabase.auth.signOut({ scope: 'local' })}>
        Sign out
      </Button>
    </main>
  )
}
