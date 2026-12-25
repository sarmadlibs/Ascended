import { createBrowserRouter, Link, Navigate } from 'react-router'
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
import { AppShell, darkButton } from './ui'
import PlanPage from './PlanPage'
import { useAppState } from './AppState'
import MemberPerks from './MemberPerks'
import { GuideBuilderRoute } from './Wellness'

function LoadingSession() {
  return <main className="grid min-h-dvh place-items-center bg-cream text-ink"><div role="status" className="text-center"><div className="mx-auto size-12 motion-safe:animate-pulse rounded-full bg-amber" /><p className="mt-4 text-sm font-bold">Opening your Ascended plan…</p></div></main>
}

function LandingRoute() {
  const { authStatus, profile } = useAppState()
  if (authStatus === 'loading') return <LoadingSession />
  if (authStatus === 'authenticated') return <Navigate to={profile.onboardingComplete ? '/app/today' : '/onboarding'} replace />
  return <LandingPage />
}

function AppGate() {
  const { authStatus, profile } = useAppState()
  if (authStatus === 'loading') return <LoadingSession />
  if (authStatus === 'guest' && !profile.onboardingComplete) return <Navigate to="/auth" replace />
  if (authStatus === 'authenticated' && !profile.onboardingComplete) return <Navigate to="/onboarding" replace />
  return <AppShell />
}

export const router = createBrowserRouter([
  { path: '/', Component: LandingRoute },
  { path: '/auth', Component: AuthPage },
  { path: '/onboarding', Component: OnboardingRoute },
  {
    path: '/app',
    Component: AppGate,
    children: [
      { index: true, Component: AppIndex },
      { path: 'today', Component: TodayPage },
      { path: 'plan', Component: PlanPage },
      { path: 'workout', Component: WorkoutPage },
      { path: 'library', Component: LibraryPage },
      { path: 'guides', Component: GuideBuilderRoute },
      { path: 'progress', Component: ProgressPage },
      { path: 'trainee', Component: TraineePage },
      { path: 'coach', Component: CoachPage },
      { path: 'account', Component: AccountPage },
      { path: 'rewards', element: <MemberPerks /> },
      { path: 'store', element: <MemberPerks store /> },
      { path: '*', element: <div className="rounded-2xl bg-cream p-6"><h1 className="text-3xl font-medium">We couldn’t find that page.</h1><Link to="/app/today" className={`${darkButton} mt-5`}>Go to Today</Link></div> },
    ],
  },
  { path: '*', Component: NotFoundPage },
])

function OnboardingRoute() {
  const { authStatus, profile } = useAppState()
  if (authStatus === 'loading') return <LoadingSession />
  if (profile.onboardingComplete) return <Navigate to="/app/today" replace />
  return <OnboardingPage />
}
