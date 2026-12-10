import { createBrowserRouter, Navigate, useLocation } from 'react-router'
import {
  AccountPage,
  AppIndex,
  AuthPage,
  CoachPage,
  LandingPage,
  LibraryPage,
  NotFoundPage,
  OnboardingPage,
  ProgressPage,
  TodayPage,
  TraineePage,
  WorkoutPage,
} from './pages'
import { AppShell } from './ui'
import PlanPage from './PlanPage'
import { useAppState } from './AppState'

function LoadingSession() {
  return <main className="grid min-h-dvh place-items-center bg-cream text-ink"><div className="text-center"><div className="mx-auto size-12 animate-pulse rounded-full bg-amber" /><p className="mt-4 text-sm font-bold">Loading your Ascended plan…</p></div></main>
}

function LandingRoute() {
  const { authStatus, profile } = useAppState()
  const location = useLocation()
  if (authStatus === 'loading') return <LoadingSession />
  // "Exit setup" in onboarding lands here; don't bounce a signed-in user straight back into setup.
  const exitedSetup = (location.state as { exitSetup?: boolean } | null)?.exitSetup && !profile.onboardingComplete
  if (authStatus === 'authenticated' && !exitedSetup) {
    // Stripe Checkout and the Billing Portal return to /#account; a cancelled checkout returns to /#pricing.
    if (window.location.hash === '#account') return <Navigate to="/app/account?billing=return" replace />
    if (window.location.hash === '#pricing') return <Navigate to="/app/account" replace />
    return <Navigate to={profile.onboardingComplete ? '/app/today' : '/onboarding'} replace />
  }
  return <LandingPage />
}

function AppGate() {
  const { authStatus, profile } = useAppState()
  if (authStatus === 'loading') return <LoadingSession />
  if (authStatus === 'guest' && !profile.onboardingComplete) return <Navigate to="/auth" replace />
  return <AppShell />
}

export const router = createBrowserRouter([
  { path: '/', Component: LandingRoute },
  { path: '/auth', Component: AuthPage },
  { path: '/onboarding', Component: OnboardingPage },
  {
    path: '/app',
    Component: AppGate,
    children: [
      { index: true, Component: AppIndex },
      { path: 'today', Component: TodayPage },
      { path: 'plan', Component: PlanPage },
      { path: 'workout', Component: WorkoutPage },
      { path: 'library', Component: LibraryPage },
      { path: 'progress', Component: ProgressPage },
      { path: 'trainee', Component: TraineePage },
      { path: 'coach', Component: CoachPage },
      { path: 'account', Component: AccountPage },
    ],
  },
  { path: '*', Component: NotFoundPage },
])
