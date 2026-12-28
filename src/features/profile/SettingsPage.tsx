import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router'
import { IconButton } from '../../components/IconButton'
import { NotificationSettings } from '../push/NotificationSettings'
import { PasswordForm } from './PasswordForm'
import { ProfileForm } from './ProfileForm'
import { SettingsSection } from './SettingsSection'
import { SignOutButton } from './SignOutButton'

export function SettingsPage() {
  const navigate = useNavigate()
  return (
    <div className="h-full overflow-y-auto">
      <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-line bg-surface p-2">
        <IconButton label="Back to chats" onClick={() => void navigate('/')}>
          <ArrowLeft className="size-5" />
        </IconButton>
        <h1 className="text-lg font-semibold">Settings</h1>
      </header>
      <div className="mx-auto grid max-w-lg gap-8 p-5 pb-16">
        <ProfileForm />
        <SettingsSection title="Notifications">
          <NotificationSettings />
        </SettingsSection>
        <SettingsSection title="Password">
          <PasswordForm />
        </SettingsSection>
        <SettingsSection title="Account">
          <SignOutButton />
        </SettingsSection>
      </div>
    </div>
  )
}
