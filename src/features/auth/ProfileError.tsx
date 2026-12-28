import { Button } from '../../components/Button'
import { LoadError } from '../../components/LoadError'
import { supabase } from '../../lib/supabase'

export function ProfileError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="grid h-full place-content-center justify-items-center">
      <LoadError onRetry={onRetry}>We could not load your profile.</LoadError>
      <Button variant="secondary" onClick={() => void supabase.auth.signOut({ scope: 'local' })}>
        Sign out
      </Button>
    </main>
  )
}
