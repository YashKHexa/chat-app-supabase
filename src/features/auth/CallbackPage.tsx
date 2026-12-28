import { CircleX } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { PageLoading } from '@/components/PageLoading'
import { Button } from '@/components/ui/button'
import { useSession } from './session'

/** Google sends people back here. The Supabase client reads the session from the address. */
export function CallbackPage() {
  const session = useSession()
  const navigate = useNavigate()
  if (session) return <Navigate to="/" replace />
  if (session === undefined) return <PageLoading label="Signing you in" />

  return (
    <main className="flex h-full">
      <EmptyState
        icon={CircleX}
        title="Google sign-in did not finish"
        description="Nothing was changed. You can try again."
      >
        <Button onClick={() => void navigate('/login', { replace: true })}>Back to sign in</Button>
      </EmptyState>
    </main>
  )
}
