import { createBrowserRouter } from 'react-router'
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

export const router = createBrowserRouter([
  { path: '/', Component: LandingPage },
  { path: '/auth', Component: AuthPage },
  { path: '/onboarding', Component: OnboardingPage },
  {
    path: '/app',
    Component: AppShell,
    children: [
      { index: true, Component: AppIndex },
      { path: 'today', Component: TodayPage },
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
