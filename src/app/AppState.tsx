import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { ApiError, backend, beginGoogleSignIn, clearStoredToken, consumeGoogleFragment, getStoredToken, setUnauthorizedHandler, storeToken, type Account, type BackendConfig, type Plan } from './backend'
import type { LogsPayload, ProfilePayload, ProgramPayload } from './models'

export const initialProfile: ProfilePayload = {
  name: 'Alex',
  email: 'alex@example.com',
  onboardingComplete: false,
  coach: { name: 'Maya', tone: 'Supportive' },
  trainee: {
    name: 'Nova',
    appearance: { color: '#FFC671', characterStyle: 'masculine', kit: 'classic', build: 'balanced' },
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

export const initialProgram: ProgramPayload = {
  currentWeek: 1,
  focus: 'Build a repeatable strength rhythm',
  chapters: [
    { id: 'foundation', title: 'Build the foundation', theme: 'Learn the movement patterns and leave room to return.', weeks: 'Weeks 1–3', status: 'current' },
    { id: 'rhythm', title: 'Own the rhythm', theme: 'Repeat the basics and make steady progress feel normal.', weeks: 'Weeks 4–7', status: 'locked' },
    { id: 'strength', title: 'Build real strength', theme: 'Add load with control and confidence.', weeks: 'Weeks 8–12', status: 'locked' },
  ],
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
    { day: 1, title: 'Full body strength', duration: 35, status: 'next' },
    { day: 3, title: 'Full body foundation', duration: 35, status: 'planned' },
    { day: 5, title: 'Strength + carry', duration: 25, status: 'planned' },
  ],
  library: [
    { id: 'strength-20', title: 'Strength in twenty', category: 'Full body', duration: 20, level: 'All levels', coach: 'Marcus', image: '/images/coaches/marcus-carry.webp' },
    { id: 'form-reset', title: 'Form reset', category: 'Technique', duration: 15, level: 'Beginner', coach: 'Maya', image: '/images/coaches/maya-band.webp' },
    { id: 'lower-basics', title: 'Lower body basics', category: 'Lower body', duration: 30, level: 'Beginner', coach: 'Leo', image: '/images/coaches/leo-squat.webp' },
    { id: 'upper-steady', title: 'Upper body steady', category: 'Upper body', duration: 25, level: 'Intermediate', coach: 'Frank', image: '/images/coaches/frank-press.webp' },
    { id: 'low-energy', title: 'Low-energy day', category: 'Recovery', duration: 12, level: 'All levels', coach: 'Owen', image: '/images/coaches/owen-rest.webp' },
    { id: 'mobility', title: 'Move better', category: 'Mobility', duration: 18, level: 'All levels', coach: 'Maya', image: '/images/coaches/maya-lunge.webp' },
    { id: 'yoga-reset', title: 'Slow flow reset', category: 'Yoga', duration: 15, level: 'All levels', coach: 'Maya', image: '/images/coaches/maya-run.webp' },
    { id: 'stretch-release', title: 'Evening release', category: 'Stretching', duration: 10, level: 'All levels', coach: 'Frank', image: '/images/coaches/frank-stretch.webp' },
  ],
}

const starterRewards: LogsPayload['rewards'] = [
  { id: 'reward-reset', title: 'Favorite coffee or smoothie', detail: 'A small ritual for showing up four times.', threshold: 4, redeemedAt: null },
  { id: 'reward-recovery', title: 'A guilt-free recovery evening', detail: 'Clear the calendar and enjoy the rest you earned.', threshold: 8, redeemedAt: null },
  { id: 'reward-gear', title: 'Something for your training kit', detail: 'Choose a useful upgrade after sixteen sessions.', threshold: 16, redeemedAt: null },
]

type AuthStatus = 'loading' | 'guest' | 'authenticated'
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'
type AppStateValue = {
  profile: ProfilePayload
  program: ProgramPayload
  logs: LogsPayload
  account: Account | null
  config: BackendConfig
  authStatus: AuthStatus
  authError: string
  saveStatus: SaveStatus
  saveError: string
  hasPaidAccess: boolean
  updateProfile: (patch: Partial<ProfilePayload>) => void
  setProfile: Dispatch<SetStateAction<ProfilePayload>>
  setProgram: Dispatch<SetStateAction<ProgramPayload>>
  completeWorkout: (readiness: WorkoutLogReadiness) => void
  addCheckIn: (checkIn: Omit<LogsPayload['checkIns'][number], 'id' | 'createdAt'>) => void
  addCoachConversation: (conversation: Omit<LogsPayload['coachConversations'][number], 'id' | 'createdAt'>) => void
  updateReward: (id: string, title: string) => void
  redeemReward: (id: string) => void
  signin: (email: string, password: string) => Promise<ProfilePayload>
  signup: (email: string, password: string, name: string) => Promise<ProfilePayload>
  signout: () => Promise<void>
  startGoogle: () => void
  startCheckout: (plan: Plan) => Promise<void>
  openBillingPortal: () => Promise<void>
  refreshAccount: () => Promise<Account>
}

type WorkoutLogReadiness = LogsPayload['workouts'][number]['readiness']
const AppStateContext = createContext<AppStateValue | null>(null)
const emptyLogs: LogsPayload = { workouts: [], rewards: starterRewards, checkIns: [], milestones: [], coachConversations: [], summary: { streak: 0, points: 0, totalMinutes: 0, completedWorkouts: 0 } }

function hasLocalActivity(logs: LogsPayload) {
  return logs.workouts.length + logs.checkIns.length + logs.milestones.length + logs.coachConversations.length > 0
}

function isEmpty(value: object) {
  return Object.keys(value).length === 0
}

function freshProfile(email: string): ProfilePayload {
  return {
    ...initialProfile,
    name: email.split('@')[0] || 'You',
    email,
    onboardingComplete: false,
    trainee: { ...initialProfile.trainee, name: 'Trainee', xp: 0, stage: 0, appearance: { ...initialProfile.trainee.appearance } },
    preferences: { ...initialProfile.preferences },
    settings: { ...initialProfile.settings },
  }
}

function mergeProfile(remote: Partial<ProfilePayload>, email: string): ProfilePayload {
  const base = freshProfile(email)
  if (isEmpty(remote)) return base
  return {
    ...base,
    ...remote,
    email: remote.email || email,
    coach: { ...base.coach, ...remote.coach },
    trainee: {
      ...base.trainee,
      ...remote.trainee,
      appearance: { ...base.trainee.appearance, ...remote.trainee?.appearance },
    },
    preferences: { ...base.preferences, ...remote.preferences },
    settings: { ...base.settings, ...remote.settings },
  }
}

function mergeProgram(remote: Partial<ProgramPayload>): ProgramPayload {
  if (isEmpty(remote)) return initialProgram
  return {
    ...initialProgram,
    ...remote,
    nextWorkout: {
      ...initialProgram.nextWorkout,
      ...remote.nextWorkout,
      exercises: remote.nextWorkout?.exercises ?? initialProgram.nextWorkout.exercises,
    },
    schedule: remote.schedule ?? initialProgram.schedule,
    library: remote.library ?? initialProgram.library,
    chapters: remote.chapters ?? initialProgram.chapters,
  }
}

function mergeLogs(remote: Partial<LogsPayload>): LogsPayload {
  if (isEmpty(remote)) return emptyLogs
  return {
    workouts: remote.workouts ?? [],
    rewards: remote.rewards?.length ? remote.rewards : starterRewards,
    checkIns: remote.checkIns ?? [],
    milestones: remote.milestones ?? [],
    coachConversations: remote.coachConversations ?? [],
    summary: { ...emptyLogs.summary, ...remote.summary },
  }
}

const guestProfile: ProfilePayload = { ...freshProfile(''), name: '' }

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(guestProfile)
  const [program, setProgram] = useState(initialProgram)
  const [logs, setLogs] = useState(emptyLogs)
  const [account, setAccount] = useState<Account | null>(null)
  const [config, setConfig] = useState<BackendConfig>({ google: false, billing: false })
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading')
  const [authError, setAuthError] = useState('')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState('')
  const initialized = useRef(false)
  const remoteReady = useRef(false)
  const saved = useRef({ profile: '', program: '', logs: '' })
  const local = useRef({ profile, program, logs })

  useEffect(() => {
    local.current = { profile, program, logs }
  }, [profile, program, logs])

  const endSession = useCallback((message = '') => {
    clearStoredToken()
    remoteReady.current = false
    setAccount(null)
    setAuthStatus('guest')
    setAuthError(message)
  }, [])

  const hydrate = useCallback(async () => {
    setAuthStatus('loading')
    const me = await backend.me()
    setAccount(me)
    // Apply nothing until all three documents load, so a partial failure never leaves a restored profile in guest mode.
    const [remoteProfile, remoteProgram, remoteLogs] = await Promise.all([backend.getProfile(), backend.getProgram(), backend.getLogs()])
    // Signed-out progress moves into an account that has nothing saved yet; the save effects upload it.
    const guest = local.current
    const migrateProfile = isEmpty(remoteProfile) && guest.profile.onboardingComplete
    const migrateProgram = isEmpty(remoteProgram) && migrateProfile
    const migrateLogs = isEmpty(remoteLogs) && hasLocalActivity(guest.logs)
    const hydratedProfile = migrateProfile ? { ...guest.profile, email: me.email } : mergeProfile(remoteProfile, me.email)
    const hydratedProgram = migrateProgram ? guest.program : mergeProgram(remoteProgram)
    const hydratedLogs = migrateLogs ? guest.logs : mergeLogs(remoteLogs)
    setProfile(hydratedProfile)
    setProgram(hydratedProgram)
    setLogs(hydratedLogs)
    // Upload migrated progress before finishing sign-in so a quick reload can't drop it; failed uploads are retried by the save effects.
    const [profileUpload, programUpload, logsUpload] = await Promise.allSettled([
      migrateProfile ? backend.putProfile(hydratedProfile) : null,
      migrateProgram ? backend.putProgram(hydratedProgram) : null,
      migrateLogs ? backend.postLogs(hydratedLogs) : null,
    ])
    const sessionEnded = [profileUpload, programUpload, logsUpload].find(result => result.status === 'rejected' && result.reason instanceof ApiError && result.reason.status === 401)
    if (sessionEnded?.status === 'rejected') throw sessionEnded.reason
    saved.current = {
      profile: profileUpload.status === 'rejected' ? '' : JSON.stringify(hydratedProfile),
      program: programUpload.status === 'rejected' ? '' : JSON.stringify(hydratedProgram),
      logs: logsUpload.status === 'rejected' ? '' : JSON.stringify(hydratedLogs),
    }
    remoteReady.current = true
    setAuthError('')
    setAuthStatus('authenticated')
    return hydratedProfile
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      const message = 'Your session has ended. Sign in again to continue.'
      endSession(message)
      if (!window.location.pathname.startsWith('/auth')) {
        window.location.assign(`/auth?error=${encodeURIComponent(message)}`)
      }
    })
    return () => setUnauthorizedHandler(undefined)
  }, [endSession])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    const google = consumeGoogleFragment()
    if (google.error) {
      setAuthError(google.error)
      if (!window.location.pathname.startsWith('/auth')) {
        window.location.assign(`/auth?error=${encodeURIComponent(google.error)}`)
      }
    }
    backend.config().then(setConfig).catch(error => setAuthError(error instanceof Error ? error.message : String(error)))
    if (google.token || getStoredToken()) {
      hydrate().catch(error => {
        // Only a 401 ends the session; a network or server error keeps the token so a reload can retry.
        if (error instanceof ApiError && error.status === 401) return
        setAuthStatus('guest')
        setAuthError(getErrorMessage(error))
      })
    } else {
      setAuthStatus('guest')
    }
  }, [endSession, hydrate])

  useEffect(() => {
    if (!remoteReady.current || authStatus !== 'authenticated') return
    const serialized = JSON.stringify(profile)
    if (serialized === saved.current.profile) return
    setSaveStatus('saving')
    setSaveError('')
    const timer = window.setTimeout(() => {
      backend.putProfile(profile).then(() => {
        saved.current.profile = serialized
        setSaveStatus('saved')
      }).catch(error => {
        setSaveError(getErrorMessage(error))
        setSaveStatus('error')
      })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [authStatus, profile])

  useEffect(() => {
    if (!remoteReady.current || authStatus !== 'authenticated') return
    const serialized = JSON.stringify(program)
    if (serialized === saved.current.program) return
    setSaveStatus('saving')
    setSaveError('')
    const timer = window.setTimeout(() => {
      backend.putProgram(program).then(() => {
        saved.current.program = serialized
        setSaveStatus('saved')
      }).catch(error => {
        setSaveError(getErrorMessage(error))
        setSaveStatus('error')
      })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [authStatus, program])

  useEffect(() => {
    if (!remoteReady.current || authStatus !== 'authenticated') return
    const serialized = JSON.stringify(logs)
    if (serialized === saved.current.logs) return
    setSaveStatus('saving')
    setSaveError('')
    const timer = window.setTimeout(() => {
      backend.postLogs(logs).then(() => {
        saved.current.logs = serialized
        setSaveStatus('saved')
      }).catch(error => {
        setSaveError(getErrorMessage(error))
        setSaveStatus('error')
      })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [authStatus, logs])

  const value = useMemo<AppStateValue>(() => ({
    profile,
    program,
    logs,
    account,
    config,
    authStatus,
    authError,
    saveStatus,
    saveError,
    hasPaidAccess: Boolean(account?.ent && (account.ent.status === 'active' || (account.ent.status === 'past_due' && new Date(account.ent.periodEnd).getTime() > Date.now()) || (account.ent.status === 'canceled' && new Date(account.ent.periodEnd).getTime() > Date.now()))),
    updateProfile: patch => setProfile(previous => ({ ...previous, ...patch })),
    setProfile,
    setProgram,
    completeWorkout: readiness => {
      // Guards against a double submit; the same planned workout can be logged again on another day.
      const today = new Date().toDateString()
      if (logs.workouts.some(log => log.workoutId === program.nextWorkout.id && new Date(log.completedAt).toDateString() === today)) return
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
        ...previous,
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
    addCheckIn: checkIn => setLogs(previous => ({
      ...previous,
      checkIns: [{ ...checkIn, id: `check-${Date.now()}`, createdAt: new Date().toISOString() }, ...previous.checkIns],
    })),
    addCoachConversation: conversation => setLogs(previous => ({
      ...previous,
      coachConversations: [{ ...conversation, id: `coach-${Date.now()}`, createdAt: new Date().toISOString() }, ...previous.coachConversations],
    })),
    updateReward: (id, title) => setLogs(previous => ({
      ...previous,
      rewards: previous.rewards.map(reward => reward.id === id ? { ...reward, title } : reward),
    })),
    redeemReward: id => setLogs(previous => ({
      ...previous,
      rewards: previous.rewards.map(reward => reward.id === id && previous.summary.completedWorkouts >= reward.threshold && !reward.redeemedAt
        ? { ...reward, redeemedAt: new Date().toISOString() }
        : reward),
    })),
    signin: async (email, password) => {
      const result = await backend.signin(email, password)
      storeToken(result.token)
      return hydrate()
    },
    signup: async (email, password, name) => {
      const result = await backend.signup(email, password)
      storeToken(result.token)
      const hydrated = await hydrate()
      const named = { ...hydrated, name: name.trim() || hydrated.name, email }
      setProfile(named)
      return named
    },
    signout: async () => {
      let failure: unknown
      try {
        if (getStoredToken()) await backend.signout()
      } catch (error) {
        failure = error
      } finally {
        endSession()
        setProfile(guestProfile)
        setProgram(initialProgram)
        setLogs(emptyLogs)
      }
      if (failure) throw failure
    },
    startGoogle: beginGoogleSignIn,
    startCheckout: async plan => {
      const result = await backend.checkout(plan)
      window.location.assign(result.url)
    },
    openBillingPortal: async () => {
      const result = await backend.portal()
      window.location.assign(result.url)
    },
    refreshAccount: async () => {
      const me = await backend.me()
      setAccount(me)
      return me
    },
  }), [account, authError, authStatus, config, endSession, hydrate, logs, profile, program, saveError, saveStatus])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState must be used inside AppStateProvider')
  return value
}

export function getErrorMessage(error: unknown) {
  return error instanceof ApiError || error instanceof Error ? error.message : String(error)
}
