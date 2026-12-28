import { Link, Navigate } from 'react-router'
import { Spinner } from '../../components/Spinner'
import { useSession } from './session'

/** Google sends people back here. The Supabase client reads the session from the address. */
export function CallbackPage() {
  const session = useSession()
  if (session) return <Navigate to="/" replace />
  if (session === undefined) return <Spinner label="Signing you in" />

  return (
    <main className="grid h-full place-content-center gap-3 p-6 text-center">
      <h1 className="text-xl font-semibold">Google sign-in did not finish</h1>
      <p className="text-muted-foreground">Nothing was changed. You can try again.</p>
      <Link to="/login" replace className="font-medium underline underline-offset-4">
        Back to sign in
      </Link>
    </main>
  )
}
