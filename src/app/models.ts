import type { CoachTone } from '../characters'

export type Equipment = 'Full gym' | 'Dumbbells' | 'Bodyweight'
export type TraineeAppearance = {
  color: string
  characterStyle: 'masculine' | 'feminine'
  bodyShape?: number
  kit: 'classic' | 'motion' | 'pro'
  build: 'balanced' | 'athletic' | 'power'
}

export type ProfilePayload = {
  name: string
  email: string
  onboardingComplete: boolean
  coach: { name: string; tone: CoachTone }
  trainee: {
    name: string
    appearance: TraineeAppearance
    xp: number
    stage: number
  }
  preferences: {
    goal: string
    experience: 'New to training' | 'Getting back into it' | 'Training regularly'
    biggestBarrier: 'Knowing what to do' | 'Finding the time' | 'Staying consistent'
    equipment: Equipment
    workoutMinutes: number
    trainingDays: number[]
  }
  settings: {
    reducedMotion: boolean
    workoutReminders: boolean
    weeklySummary: boolean
  }
}

export type Exercise = {
  id: string
  name: string
  sets: number
  reps: string
  completed: boolean
  coachCue: string
}

export type ProgramPayload = {
  currentWeek: number
  focus: string
  chapters: Array<{
    id: string
    title: string
    theme: string
    weeks: string
    status: 'complete' | 'current' | 'locked'
  }>
  nextWorkout: {
    id: string
    title: string
    duration: number
    equipment: Equipment
    exercises: Exercise[]
  }
  schedule: Array<{
    day: number
    title: string
    duration: number
    status: 'complete' | 'next' | 'planned'
  }>
  library: Array<{
    id: string
    title: string
    category: string
    duration: number
    level: string
    coach: string
    image: string
  }>
}

export type WorkoutLog = {
  id: string
  workoutId: string
  title: string
  completedAt: string
  duration: number
  readiness: 'Good' | 'Tired' | 'Short on time'
  pointsEarned: number
}

export type LogsPayload = {
  workouts: WorkoutLog[]
  rewards: Array<{
    id: string
    title: string
    detail: string
    threshold: number
    redeemedAt: string | null
  }>
  checkIns: Array<{
    id: string
    createdAt: string
    energy: 'Low' | 'Steady' | 'High'
    soreness: 'Fresh' | 'Some soreness' | 'Very sore'
    availableMinutes: number
  }>
  milestones: Array<{
    id: string
    title: string
    detail: string
    achievedAt: string
  }>
  coachConversations: Array<{
    id: string
    createdAt: string
    coach: string
    prompt: string
    response: string
  }>
  summary: {
    streak: number
    points: number
    totalMinutes: number
    completedWorkouts: number
  }
}

export type BackendPayloads = {
  '/profile': ProfilePayload
  '/program': ProgramPayload
  '/logs': LogsPayload
}
