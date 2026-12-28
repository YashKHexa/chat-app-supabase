import { Link, useLocation } from 'react-router'
import { Logo } from '@/components/Logo'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, FieldSeparator } from '@/components/ui/field'
import { EmailForm } from './EmailForm'
import { GoogleButton } from './GoogleButton'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { state } = useLocation()
  const signup = mode === 'signup'

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-6 p-4">
      <Logo />
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>{signup ? 'Create your account' : 'Sign in'}</h1>
          </CardTitle>
          <CardDescription>
            {signup ? 'Already have an account?' : 'New to Konvo?'}{' '}
            <Link
              to={signup ? '/login' : '/signup'}
              state={state}
              className="font-medium text-foreground underline underline-offset-4"
            >
              {signup ? 'Sign in' : 'Create an account'}
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <GoogleButton />
            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
              or use your email
            </FieldSeparator>
            <EmailForm signup={signup} />
          </FieldGroup>
        </CardContent>
      </Card>
    </main>
  )
}
