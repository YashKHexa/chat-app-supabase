import { Link, useLocation } from 'react-router'
import { EmailForm } from './EmailForm'
import { GoogleButton } from './GoogleButton'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { state } = useLocation()
  const signup = mode === 'signup'

  return (
    <main className="grid min-h-full place-items-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-12" />
          <span className="text-2xl font-semibold tracking-tight">Konvo</span>
        </div>
        <h1 className="mb-6 text-xl font-semibold">
          {signup ? 'Create your account' : 'Sign in'}
        </h1>

        <GoogleButton />
        <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or use your email
          <span className="h-px flex-1 bg-border" />
        </div>
        <EmailForm signup={signup} />

        <p className="mt-6 text-sm text-muted-foreground">
          {signup ? 'Already have an account?' : 'New to Konvo?'}{' '}
          <Link
            to={signup ? '/login' : '/signup'}
            state={state}
            className="font-medium text-foreground underline underline-offset-4"
          >
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </main>
  )
}
