import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from './components/ui/toast'
import { TooltipProvider } from './components/ui/tooltip'
import { AuthPage } from './features/auth/AuthPage'
import { CallbackPage } from './features/auth/CallbackPage'
import { OnboardingPage } from './features/auth/OnboardingPage'
import { RequireProfile } from './features/auth/RequireProfile'
import { RequireSignedOut } from './features/auth/RequireSignedOut'
import { ConversationPage } from './features/messages/ConversationPage'
import { SettingsPage } from './features/profile/SettingsPage'
import { ChatLayout } from './layout/ChatLayout'
import { NoChatOpen } from './layout/NoChatOpen'

const router = createBrowserRouter([
  { path: '/auth/callback', Component: CallbackPage },
  {
    Component: RequireSignedOut,
    children: [
      { path: '/login', element: <AuthPage key="login" mode="login" /> },
      { path: '/signup', element: <AuthPage key="signup" mode="signup" /> },
    ],
  },
  {
    Component: RequireProfile,
    children: [
      { path: '/welcome', Component: OnboardingPage },
      {
        Component: ChatLayout,
        children: [
          { path: '/c/:conversationId', Component: ConversationPage },
          { path: '/settings', Component: SettingsPage },
          { path: '*', Component: NoChatOpen },
        ],
      },
    ],
  },
])

export function App() {
  return (
    <TooltipProvider delay={400}>
      <RouterProvider router={router} />
      <Toaster />
    </TooltipProvider>
  )
}
