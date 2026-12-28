import { Navigate, Outlet, useLocation } from 'react-router'
import { Spinner } from '../../components/Spinner'
import { useSession } from './session'

/** For the sign-in and sign-up pages. */
export function RequireSignedOut() {
  const session = useSession()
  const state = useLocation().state as { from?: string } | null
  if (session === undefined) return <Spinner />
  if (session) return <Navigate to={state?.from ?? '/'} replace />
  return <Outlet />
}
