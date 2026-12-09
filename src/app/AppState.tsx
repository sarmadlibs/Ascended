import { createContext, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type { LogsPayload, ProfilePayload, ProgramPayload } from './models'

const initialProfile: ProfilePayload = {
  name: 'Alex',
  email: 'alex@example.com',
  onboardingComplete: false,
  coach: { name: 'Maya', tone: 'Supportive' },
  trainee: {
    name: 'Nova',
    appearance: { color: '#FFC671', kit: 'classic', build: 'balanced' },
    xp: 180,
    stage: 1,
  },
  preferences: {
    goal: 'Build strength',
    experience: 'Getting back into it',
    biggestBarrier: 'Knowing what to do',
    equipment: 'Dumbbells',
    workoutMinutes: 35,
    trainingDays: [1, 3, 5],
  },
  settings: { reducedMotion: false, workoutReminders: true, weeklySummary: true },
}

const initialProgram: ProgramPayload = {
  currentWeek: 4,
  focus: 'Build a repeatable strength rhythm',
  nextWorkout: {
    id: 'full-body-04',
    title: 'Full body strength',
    duration: 35,
    equipment: 'Dumbbells',
    exercises: [
      { id: 'goblet-squat', name: 'Goblet squat', sets: 3, reps: '10', completed: false, coachCue: 'Keep the weight close and sit between your hips.' },
      { id: 'one-arm-row', name: 'One-arm row', sets: 3, reps: '10 / side', completed: false, coachCue: 'Pull your elbow toward your back pocket.' },
      { id: 'romanian-deadlift', name: 'Romanian deadlift', sets: 3, reps: '8', completed: false, coachCue: 'Push your hips back and keep the dumbbells close.' },
      { id: 'floor-press', name: 'Floor press', sets: 2, reps: '12', completed: false, coachCue: 'Pause softly when your arms meet the floor.' },
    ],
  },
  schedule: [
    { day: 1, title: 'Full body foundation', duration: 35, status: 'complete' },
    { day: 3, title: 'Full body strength', duration: 35, status: 'next' },
    { day: 5, title: 'Strength + carry', duration: 25, status: 'planned' },
  ],
  library: [
    { id: 'strength-20', title: 'Strength in twenty', category: 'Full body', duration: 20, level: 'All levels', coach: 'Marcus', image: '/images/coaches/marcus-carry.webp' },
    { id: 'form-reset', title: 'Form reset', category: 'Technique', duration: 15, level: 'Beginner', coach: 'Maya', image: '/images/coaches/maya-band.webp' },
    { id: 'lower-basics', title: 'Lower body basics', category: 'Lower body', duration: 30, level: 'Beginner', coach: 'Leo', image: '/images/coaches/leo-squat.webp' },
    { id: 'upper-steady', title: 'Upper body steady', category: 'Upper body', duration: 25, level: 'Intermediate', coach: 'Frank', image: '/images/coaches/frank-press.webp' },
    { id: 'low-energy', title: 'Low-energy day', category: 'Recovery', duration: 12, level: 'All levels', coach: 'Owen', image: '/images/coaches/owen-rest.webp' },
    { id: 'mobility', title: 'Move better', category: 'Mobility', duration: 18, level: 'All levels', coach: 'Maya', image: '/images/coaches/maya-lunge.webp' },
  ],
}

const initialLogs: LogsPayload = {
  workouts: [
    { id: 'log-3', workoutId: 'foundation-03', title: 'Full body foundation', completedAt: '2026-12-07T08:30:00Z', duration: 32, readiness: 'Good', pointsEarned: 40 },
    { id: 'log-2', workoutId: 'upper-02', title: 'Upper body steady', completedAt: '2026-12-04T17:15:00Z', duration: 27, readiness: 'Tired', pointsEarned: 40 },
    { id: 'log-1', workoutId: 'lower-01', title: 'Lower body basics', completedAt: '2026-12-01T07:40:00Z', duration: 35, readiness: 'Good', pointsEarned: 40 },
  ],
  summary: { streak: 3, points: 180, totalMinutes: 94, completedWorkouts: 3 },
}

type AppStateValue = {
  profile: ProfilePayload
  program: ProgramPayload
  logs: LogsPayload
  updateProfile: (patch: Partial<ProfilePayload>) => void
  setProfile: Dispatch<SetStateAction<ProfilePayload>>
  setProgram: Dispatch<SetStateAction<ProgramPayload>>
  completeWorkout: (readiness: WorkoutLogReadiness) => void
}

type WorkoutLogReadiness = LogsPayload['workouts'][number]['readiness']
const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(initialProfile)
  const [program, setProgram] = useState(initialProgram)
  const [logs, setLogs] = useState(initialLogs)

  const value = useMemo<AppStateValue>(() => ({
    profile,
    program,
    logs,
    updateProfile: patch => setProfile(previous => ({ ...previous, ...patch })),
    setProfile,
    setProgram,
    completeWorkout: readiness => {
      if (logs.workouts.some(log => log.workoutId === program.nextWorkout.id)) return
      const entry = {
        id: `log-${Date.now()}`,
        workoutId: program.nextWorkout.id,
        title: program.nextWorkout.title,
        completedAt: new Date().toISOString(),
        duration: program.nextWorkout.duration,
        readiness,
        pointsEarned: 40,
      }
      setLogs(previous => ({
        workouts: [entry, ...previous.workouts],
        summary: {
          streak: previous.summary.streak + 1,
          points: previous.summary.points + 40,
          totalMinutes: previous.summary.totalMinutes + program.nextWorkout.duration,
          completedWorkouts: previous.summary.completedWorkouts + 1,
        },
      }))
      setProfile(previous => {
        const xp = previous.trainee.xp + 40
        const stage = xp >= 520 ? 3 : xp >= 280 ? 2 : xp >= 120 ? 1 : 0
        return { ...previous, trainee: { ...previous.trainee, xp, stage } }
      })
    },
  }), [logs, profile, program])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState must be used inside AppStateProvider')
  return value
}
