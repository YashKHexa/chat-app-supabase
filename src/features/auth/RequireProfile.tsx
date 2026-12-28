import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoading } from '@/components/PageLoading'
import { useProfile } from '@/features/profile/queries'
import { ProfileError } from './ProfileError'
import { ProfileContext, useSession } from './session'

/** For signed-in users. New users choose a username first. */
export function RequireProfile() {
  const session = useSession()
  const { pathname } = useLocation()
  const { data: profile, isPending, refetch } = useProfile(session?.user.id)

  if (session === null) return <Navigate to="/login" replace state={{ from: pathname }} />
  if (session === undefined || isPending) return <PageLoading />
  if (!profile) return <ProfileError onRetry={() => void refetch()} />

  const isNew = !profile.onboarded_at
  if (isNew && pathname !== '/welcome') return <Navigate to="/welcome" replace />
  if (!isNew && pathname === '/welcome') return <Navigate to="/" replace />

  return (
    <ProfileContext value={profile}>
      <Outlet />
    </ProfileContext>
  )
}
