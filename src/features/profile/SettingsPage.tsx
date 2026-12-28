import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router'
import { IconButton } from '@/components/IconButton'
import { NotificationSettings } from '@/features/push/NotificationSettings'
import { ThemePicker } from '@/features/theme/ThemePicker'
import { PasswordForm } from './PasswordForm'
import { ProfileForm } from './ProfileForm'
import { SettingsSection } from './SettingsSection'
import { SignOutButton } from './SignOutButton'

export function SettingsPage() {
  const navigate = useNavigate()
  return (
    <div className="flex h-full flex-col">
      <header className="flex min-h-15 items-center gap-2 border-b bg-card p-2">
        <IconButton label="Back to chats" onClick={() => void navigate('/')}>
          <ArrowLeft />
        </IconButton>
        <h1 className="font-semibold">Settings</h1>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-lg flex-col gap-4 p-4 pb-12">
          <SettingsSection title="Profile">
            <ProfileForm />
          </SettingsSection>
          <SettingsSection title="Theme">
            <ThemePicker />
          </SettingsSection>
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
    </div>
  )
}
