import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import LandingPage from '../App'
import { primaryCoaches, specialists, type CoachTone } from '../characters'
import { useAppState } from './AppState'
import OnboardingExperience from './OnboardingExperience'
import WorkoutExperience from './WorkoutExperience'
import TraineeExperience from './TraineeExperience'
import type { Equipment, ProfilePayload } from './models'
import { CharacterImage, Icon, Logo, card, darkButton, eyebrow, title } from './ui'

export { LandingPage }

const field = 'min-h-13 w-full rounded-xl border border-espresso/10 bg-card px-4 text-base font-semibold outline-none transition focus:border-accent focus:ring-2 focus:ring-amber'

export function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [notice, setNotice] = useState('')
  function submit(event: FormEvent) {
    event.preventDefault()
    setNotice('The authentication request is ready for the documented auth contract. No credentials were sent because that contract is not present in this workspace.')
  }
  return <main className="grid min-h-dvh bg-cream text-ink lg:grid-cols-[.9fr_1.1fr]">
    <section className="flex flex-col p-5 sm:p-8 lg:p-12"><Link to="/" className="w-fit"><Logo /></Link><div className="mx-auto my-auto w-full max-w-md py-12"><p className={eyebrow}>{mode === 'signin' ? 'Welcome back' : 'Start your ascent'}</p><h1 className="mt-3 text-[clamp(2.8rem,8vw,4.8rem)] leading-none font-medium tracking-[-.06em]">{mode === 'signin' ? 'Your next move is waiting.' : 'A plan that learns you.'}</h1><div className="mt-7 flex rounded-full bg-card p-1"><button type="button" onClick={() => { setMode('signin'); setNotice('') }} className={`min-h-11 flex-1 rounded-full text-sm font-bold ${mode === 'signin' ? 'bg-espresso text-cream' : ''}`}>Sign in</button><button type="button" onClick={() => { setMode('signup'); setNotice('') }} className={`min-h-11 flex-1 rounded-full text-sm font-bold ${mode === 'signup' ? 'bg-espresso text-cream' : ''}`}>Create account</button></div><form onSubmit={submit} className="mt-6 grid gap-4">{mode === 'signup' && <label className="grid gap-2 text-sm font-bold">First name<input name="name" autoComplete="given-name" className={field} placeholder="Alex" /></label>}<label className="grid gap-2 text-sm font-bold">Email<input name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" required /></label><label className="grid gap-2 text-sm font-bold">Password<input name="password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className={field} placeholder="At least 8 characters" required /></label><button className={`${darkButton} mt-2 w-full`}>{mode === 'signin' ? 'Sign in' : 'Create my account'} <Icon name="arrow" size={17} /></button></form>{notice && <p role="status" className="mt-4 rounded-xl bg-amber/50 p-4 text-sm leading-relaxed">{notice}</p>}<Link to="/onboarding" className="mt-5 inline-flex min-h-11 items-center justify-center text-sm font-bold underline underline-offset-4">Preview onboarding without signing in</Link></div><p className="text-xs leading-relaxed text-accent">By continuing, you agree to the future Ascended terms and privacy policy. These legal documents require approval before launch.</p></section>
    <section className="relative hidden overflow-hidden bg-espresso lg:block"><CharacterImage src="/images/coaches/lineup.webp" alt="The Ascended coaching team" className="absolute inset-0 size-full" /><div className="absolute inset-x-8 bottom-8 rounded-3xl bg-[#261b12]/85 p-7 text-cream backdrop-blur-xl"><p className="text-xs font-bold uppercase tracking-[.14em] text-amber">Your whole coaching team</p><p className="mt-3 max-w-xl text-3xl leading-tight font-medium tracking-[-.035em]">“Know what workout to do next—without turning fitness into another job.”</p></div></section>
  </main>
}

const goals = ['Build strength', 'Get consistent', 'Learn the basics']
const equipment: Equipment[] = ['Full gym', 'Dumbbells', 'Bodyweight']

export function OnboardingPage() {
  return <OnboardingExperience />
}

export function TodayPage() {
  const { profile, program, logs } = useAppState()
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  return <><div className="flex flex-wrap items-end justify-between gap-4"><div><p className={eyebrow}>Your next move</p><h1 className={`mt-2 ${title}`}>Good morning, {profile.name}.</h1></div><div className="flex gap-2"><span className="rounded-full bg-cream px-4 py-2 text-sm font-bold">{logs.summary.streak} session streak</span><span className="rounded-full bg-amber px-4 py-2 text-sm font-bold">{logs.summary.points} pts</span></div></div><section className="mt-7 grid overflow-hidden rounded-[28px] bg-espresso text-cream lg:grid-cols-[1.1fr_.9fr]"><div className="order-2 p-6 sm:p-9 lg:order-1"><p className="text-xs font-bold uppercase tracking-[.14em] text-amber">Today · {program.nextWorkout.duration} minutes</p><h2 className="mt-4 text-[clamp(2.8rem,6vw,5rem)] leading-[.95] font-medium tracking-[-.06em]">{program.nextWorkout.title}.</h2><p className="mt-4 max-w-lg leading-relaxed text-cream/70">Four clear movements, adapted to your {profile.preferences.equipment.toLowerCase()} setup. Nothing extra to decide.</p><div className="mt-6 grid gap-2">{program.nextWorkout.exercises.slice(0, 3).map((exercise, index) => <div key={exercise.id} className="flex min-h-13 items-center gap-3 rounded-xl bg-cream/8 px-4"><span className="grid size-7 place-items-center rounded-full bg-cream/10 text-xs font-bold">{index + 1}</span><span className="flex-1 text-sm font-bold">{exercise.name}</span><span className="text-xs font-bold text-amber">{exercise.sets} × {exercise.reps}</span></div>)}</div><Link to="/app/workout" className={`${darkButton} mt-6 bg-amber text-espresso hover:bg-cream`}>Start workout <Icon name="arrow" size={17} /></Link></div><div className="relative order-1 min-h-72 lg:order-2"><CharacterImage src={coach.actionImage} alt={`${coach.name}, your coach`} className="absolute inset-0 size-full" /><div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-[#241910]/85 p-4 backdrop-blur-xl"><p className="text-xs font-bold text-amber">{coach.name} · {profile.coach.tone}</p><p className="mt-1 text-sm">Your last session looked steady. Let’s keep the plan moving.</p></div></div></section><div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><section className={card}><p className={eyebrow}>This week</p><div className="mt-4 grid grid-cols-7 gap-1.5">{['S','M','T','W','T','F','S'].map((day,index) => <div key={`${day}-${index}`} className={`grid aspect-[.82] place-items-center rounded-xl text-xs font-bold ${profile.preferences.trainingDays.includes(index) ? 'bg-amber' : 'bg-card'}`}>{day}</div>)}</div><p className="mt-4 text-sm text-accent">Plans move with your week. A shorter session still counts.</p></section><section className="rounded-[24px] bg-amber p-6"><p className="text-sm font-bold">Trainee growth</p><p className="mt-2 text-4xl font-medium tracking-[-.05em]">{profile.trainee.xp} XP</p><p className="mt-4 text-sm leading-relaxed">Every completed session changes the version of you in progress.</p></section></div></>
}

export function WorkoutPage() {
  return <WorkoutExperience />
}

export function LibraryPage() {
  const { program } = useAppState()
  const [filter, setFilter] = useState('All')
  const filters = ['All', ...new Set(program.library.map(item => item.category))]
  const items = filter === 'All' ? program.library : program.library.filter(item => item.category === filter)
  return <><p className={eyebrow}>Workout library</p><h1 className={`mt-2 ${title}`}>The right session for the day you have.</h1><div className="mt-7 flex gap-2 overflow-x-auto pb-2">{filters.map(item => <button type="button" key={item} onClick={() => setFilter(item)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${filter === item ? 'bg-espresso text-cream' : 'bg-cream'}`}>{item}</button>)}</div><div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <article key={item.id} className="overflow-hidden rounded-[24px] bg-cream"><CharacterImage src={item.image} alt={`${item.coach} demonstrating ${item.title}`} className="aspect-[1.2]" /><div className="p-5"><p className="text-xs font-bold text-accent">{item.category} · {item.duration} min</p><h2 className="mt-2 text-2xl font-medium tracking-[-.035em]">{item.title}</h2><div className="mt-5 flex items-center justify-between"><span className="text-xs font-bold">{item.coach} · {item.level}</span><Link to="/app/workout" className="grid size-11 place-items-center rounded-full bg-espresso text-cream" aria-label={`Open ${item.title}`}><Icon name="play" size={17}/></Link></div></div></article>)}</div></>
}

export function ProgressPage() {
  const { profile, logs } = useAppState()
  const [search] = useSearchParams()
  return <><p className={eyebrow}>Progress without punishment</p><h1 className={`mt-2 ${title}`}>Proof that you’re showing up.</h1>{search.get('completed') && <div className="mt-5 rounded-2xl bg-amber p-4 text-sm font-bold">Workout logged. Your trainee earned 40 XP.</div>}<div className="mt-7 grid gap-3 sm:grid-cols-3">{[['Sessions',logs.summary.completedWorkouts],['Training time',`${logs.summary.totalMinutes} min`],['Current streak',logs.summary.streak]].map(([label,value]) => <article key={label} className={card}><p className="text-sm font-bold text-accent">{label}</p><p className="mt-5 text-5xl font-medium tracking-[-.055em]">{value}</p></article>)}</div><div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><section className={card}><div className="flex items-end justify-between"><div><p className={eyebrow}>Last six weeks</p><h2 className="mt-1 text-2xl font-medium">Consistency trend</h2></div><span className="text-sm font-bold">+22%</span></div><div className="mt-8 flex h-48 items-end gap-3">{[38,52,45,68,74,88].map((height,index) => <div key={height} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-xl bg-amber transition-all" style={{ height: `${height}%` }} /><span className="text-[10px] font-bold text-accent">W{index + 1}</span></div>)}</div></section><section className="rounded-[24px] bg-espresso p-6 text-cream"><p className="text-xs font-bold uppercase tracking-[.14em] text-amber">{profile.trainee.name} is evolving</p><p className="mt-3 text-4xl font-medium">{profile.trainee.xp} XP</p><p className="mt-3 text-sm leading-relaxed text-cream/65">Stage {profile.trainee.stage + 1} · {['First steps','Building rhythm','Getting stronger','In your element'][profile.trainee.stage]}</p><div className="mt-6 h-2 overflow-hidden rounded-full bg-cream/10"><div className="h-full rounded-full bg-amber" style={{ width: `${Math.min(100, profile.trainee.xp / 5.2)}%` }} /></div></section></div><section className={`${card} mt-5`}><p className={eyebrow}>Recent sessions</p><div className="mt-4 divide-y divide-espresso/10">{logs.workouts.map(log => <div key={log.id} className="flex flex-wrap items-center gap-3 py-4"><span className="grid size-10 place-items-center rounded-full bg-amber"><Icon name="check" size={18}/></span><div className="min-w-0 flex-1"><p className="font-bold">{log.title}</p><p className="text-xs text-accent">{new Date(log.completedAt).toLocaleDateString()} · {log.readiness}</p></div><span className="text-sm font-bold">{log.duration} min</span></div>)}</div></section></>
}

export function TraineePage() {
  return <TraineeExperience />
}

function SettingChoice({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<select value={value} onChange={event => onChange(event.target.value)} className={field}>{options.map(option => <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>)}</select></label>
}

export function CoachPage() {
  const { profile, setProfile } = useAppState()
  const current = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  function chooseCoach(name: string, tone = profile.coach.tone) {
    setProfile(previous => ({ ...previous, coach: { name, tone } }))
  }
  return <><p className={eyebrow}>Your coaching team</p><h1 className={`mt-2 ${title}`}>The right voice for every part of the work.</h1><section className="mt-7 grid overflow-hidden rounded-[28px] bg-espresso text-cream lg:grid-cols-[.9fr_1.1fr]"><CharacterImage src={current.actionImage} alt={`${current.name}, your coach`} className="min-h-80" /><div className="p-6 sm:p-9"><p className="text-xs font-bold text-amber">CURRENT COACH · {profile.coach.tone}</p><h2 className="mt-3 text-5xl font-medium tracking-[-.05em]">{current.name}</h2><p className="mt-3 max-w-md text-lg text-cream/70">{current.description}</p><p className="mt-7 text-sm font-bold">How should {current.name} coach you?</p><div className="mt-3 flex flex-wrap gap-2">{(['Supportive','Technical','Direct'] as CoachTone[]).map(tone => <button type="button" key={tone} onClick={() => chooseCoach(current.name, tone)} className={`min-h-11 rounded-full px-4 text-xs font-bold ${profile.coach.tone === tone ? 'bg-amber text-espresso' : 'bg-cream/10'}`}>{tone}</button>)}</div></div></section><h2 className="mt-9 text-2xl font-medium">Primary coaches</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{primaryCoaches.map(coach => <button type="button" key={coach.name} onClick={() => chooseCoach(coach.name, coach.defaultTone)} className={`overflow-hidden rounded-2xl bg-cream text-left ${coach.name === current.name ? 'ring-3 ring-amber' : ''}`}><CharacterImage src={coach.image} alt={coach.name} className="aspect-square" /><span className="block p-4"><strong>{coach.name}</strong><small className="mt-1 block text-accent">{coach.shortRole}</small></span></button>)}</div><h2 className="mt-9 text-2xl font-medium">Specialists, when you need them</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{specialists.map(coach => <article key={coach.name} className="grid overflow-hidden rounded-2xl bg-cream sm:grid-cols-[150px_1fr]"><CharacterImage src={coach.image} alt={coach.name} className="min-h-44" /><div className="p-5"><p className="text-xs font-bold text-accent">{coach.role}</p><h3 className="mt-1 text-2xl font-medium">{coach.name}</h3><p className="mt-2 text-sm leading-relaxed">{coach.description}</p></div></article>)}</div></>
}

export function AccountPage() {
  const { profile, setProfile } = useAppState()
  const [saved, setSaved] = useState(false)
  const updateSettings = (patch: Partial<ProfilePayload['settings']>) => setProfile(previous => ({ ...previous, settings: { ...previous.settings, ...patch } }))
  return <><p className={eyebrow}>Account</p><h1 className={`mt-2 ${title}`}>Your plan, your preferences.</h1><div className="mt-7 grid gap-5 lg:grid-cols-[1fr_.65fr]"><section className={card}><h2 className="text-2xl font-medium">Profile</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold">Name<input value={profile.name} onChange={event => setProfile(previous => ({ ...previous, name: event.target.value }))} className={field} /></label><label className="grid gap-2 text-sm font-bold">Email<input value={profile.email} readOnly className={`${field} opacity-60`} /></label><SettingChoice label="Goal" value={profile.preferences.goal} options={goals} onChange={goal => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, goal } }))} /><SettingChoice label="Equipment" value={profile.preferences.equipment} options={equipment} onChange={value => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, equipment: value as Equipment } }))} /></div><button type="button" onClick={() => { setSaved(true); window.setTimeout(() => setSaved(false), 2000) }} className={`${darkButton} mt-6`}>{saved ? 'Changes held in this preview' : 'Save changes'}</button></section><div className="grid gap-5"><section className={card}><h2 className="text-2xl font-medium">Notifications</h2><div className="mt-4 grid gap-2"><Toggle label="Workout reminders" checked={profile.settings.workoutReminders} onChange={workoutReminders => updateSettings({ workoutReminders })} /><Toggle label="Weekly progress summary" checked={profile.settings.weeklySummary} onChange={weeklySummary => updateSettings({ weeklySummary })} /><Toggle label="Reduce motion" checked={profile.settings.reducedMotion} onChange={reducedMotion => updateSettings({ reducedMotion })} /></div></section><section className="rounded-[24px] bg-amber p-6"><p className="text-xs font-bold uppercase tracking-[.14em]">Membership preview</p><p className="mt-3 text-3xl font-medium">$59.99 / year</p><p className="mt-2 text-sm leading-relaxed">Billing and subscription status require the documented Stripe endpoints. No payment state is implied here.</p></section><Link to="/auth" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso text-sm font-bold text-cream"><Icon name="logout" size={18}/> Sign out</Link></div></div></>
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex min-h-14 items-center justify-between gap-4 rounded-xl bg-card px-4 text-sm font-bold">{label}<input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="size-5 accent-[#453421]" /></label>
}

export function NotFoundPage() {
  return <main className="grid min-h-dvh place-items-center bg-cream p-5 text-center text-ink"><div><Logo /><p className={`${eyebrow} mt-10`}>404</p><h1 className="mt-3 text-5xl font-medium tracking-[-.055em]">That route took a rest day.</h1><Link to="/" className={`${darkButton} mt-7`}>Back home <Icon name="arrow" size={17}/></Link></div></main>
}

export function AppIndex() {
  return <Navigate to="/app/today" replace />
}
