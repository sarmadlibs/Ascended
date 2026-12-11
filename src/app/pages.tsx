import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import LandingPage from '../App'
import { getErrorMessage, useAppState } from './AppState'
import CoachExperience from './CoachExperience'
import OnboardingExperience from './OnboardingExperience'
import ProgressExperience from './ProgressExperience'
import TodayExperience from './TodayExperience'
import WorkoutExperience from './WorkoutExperience'
import TraineeExperience from './TraineeExperience'
import type { Equipment, ProfilePayload } from './models'
import { CharacterImage, Icon, Logo, card, darkButton, eyebrow, title } from './ui'

export { LandingPage }

const field = 'min-h-13 w-full rounded-xl border border-espresso/10 bg-card px-4 text-base font-semibold outline-none transition focus:border-accent focus:ring-2 focus:ring-amber'
const authBenefits = ['A plan built around your real week', 'Sessions that adapt when life changes', 'Progress without guilt or punishment']

export function AuthPage() {
  const { account, authStatus, authError, config, profile, signin, signout, signup, startGoogle } = useAppState()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [notice, setNotice] = useState(search.get('error') ?? authError)
  const [submitting, setSubmitting] = useState(false)
  useEffect(() => {
    if (authError) setNotice(authError)
  }, [authError])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    const name = String(data.get('name') ?? '').trim()
    setNotice('')
    setSubmitting(true)
    try {
      const loadedProfile = mode === 'signin'
        ? await signin(email, password)
        : await signup(email, password, name)
      navigate(loadedProfile.onboardingComplete ? '/app/today' : '/onboarding', { replace: true })
    } catch (error) {
      setNotice(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }
  async function switchAccount() {
    setNotice('')
    setSubmitting(true)
    try {
      await signout()
    } catch (error) {
      setNotice(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }
  const signedIn = authStatus === 'authenticated' && !submitting
  const home = profile.onboardingComplete ? '/app/today' : '/onboarding'
  return <main className="relative min-h-dvh overflow-hidden bg-cream text-ink lg:grid lg:grid-cols-[minmax(480px,.88fr)_minmax(540px,1.12fr)]">
    <div className="pointer-events-none absolute -top-48 -left-32 size-[420px] rounded-full bg-amber/20 blur-3xl lg:hidden" />
    <section className="relative z-10 flex min-h-dvh flex-col px-5 py-5 sm:px-9 sm:py-7 lg:px-[clamp(2.5rem,5vw,5.5rem)] lg:py-8 [@media(min-width:64rem)_and_(max-height:68rem)]:py-5">
      <div className="flex items-center justify-between"><Link to="/" className="w-fit transition-transform duration-300 hover:-translate-y-0.5"><Logo /></Link><Link to="/" className="rounded-full border border-espresso/10 bg-cream/70 px-4 py-2.5 text-xs font-bold text-accent backdrop-blur-md transition hover:border-espresso/25 hover:text-espresso">Back home</Link></div>
      <div className="mx-auto my-auto w-full max-w-[460px] py-10 sm:py-14 lg:py-8 [@media(min-width:64rem)_and_(max-height:68rem)]:py-4">
        <div className="mb-7 flex items-center gap-3 lg:hidden"><div className="flex -space-x-2">{['maya','marcus','leo'].map(name => <img key={name} src={`/images/coaches/${name}-${name === 'maya' ? 'band' : name === 'marcus' ? 'carry' : 'squat'}.webp`} alt="" className="size-10 rounded-full border-2 border-cream bg-card object-cover" />)}</div><p className="text-xs font-bold leading-tight text-accent">Seven specialists.<br/>One clear next move.</p></div>
        <div key={mode} className="motion-safe:animate-auth-shift">
          <p className={eyebrow}>{mode === 'signin' ? 'Welcome back' : 'Start your ascent'}</p>
          <h1 className="mt-3 text-balance text-[clamp(3rem,8vw,5.1rem)] leading-[.92] font-medium tracking-[-.065em] lg:text-[clamp(2.75rem,6.8vh,5.1rem)]">{mode === 'signin' ? 'Ready when you are.' : 'Make training feel obvious.'}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-accent [@media(min-width:64rem)_and_(max-height:68rem)]:mt-3">{mode === 'signin' ? 'Your plan, coach, and next session are exactly where you left them.' : 'Tell us about your real life. We’ll turn it into a plan you can actually follow.'}</p>
        </div>
        {signedIn ? <div className="mt-7 [@media(min-width:64rem)_and_(max-height:68rem)]:mt-5 grid gap-3 rounded-2xl bg-card p-5 motion-safe:animate-auth-fields">
          <p className="text-sm text-accent">Signed in as <strong className="block text-base text-ink wrap-anywhere">{account?.email || profile.email}</strong></p>
          <Link to={home} replace className={`${darkButton} group mt-1 w-full`}>{profile.onboardingComplete ? 'Continue to today' : 'Continue setup'} <span className="transition-transform group-hover:translate-x-1"><Icon name="arrow" size={16}/></span></Link>
          <button type="button" onClick={switchAccount} className="min-h-12 w-full rounded-full border border-espresso/12 bg-cream/70 text-sm font-bold transition hover:bg-white">Use a different account</button>
        </div> : <>
        <div role="tablist" aria-label="Account access" className="relative mt-7 [@media(min-width:64rem)_and_(max-height:68rem)]:mt-5 grid grid-cols-2 rounded-2xl bg-card p-1.5">
          <span aria-hidden="true" className={`absolute inset-y-1.5 w-[calc(50%-6px)] rounded-xl bg-espresso shadow-[0_8px_24px_rgba(69,52,33,.18)] transition-transform duration-500 ease-fluid ${mode === 'signup' ? 'translate-x-full' : ''}`} />
          <button role="tab" aria-selected={mode === 'signin'} type="button" onClick={() => { setMode('signin'); setNotice('') }} className={`relative z-10 min-h-11 rounded-xl text-sm font-bold transition-colors duration-300 ${mode === 'signin' ? 'text-cream' : 'text-accent'}`}>Sign in</button>
          <button role="tab" aria-selected={mode === 'signup'} type="button" onClick={() => { setMode('signup'); setNotice('') }} className={`relative z-10 min-h-11 rounded-xl text-sm font-bold transition-colors duration-300 ${mode === 'signup' ? 'text-cream' : 'text-accent'}`}>Create account</button>
        </div>
        <form key={`form-${mode}`} onSubmit={submit} className="mt-6 grid gap-4 motion-safe:animate-auth-fields [@media(min-width:64rem)_and_(max-height:68rem)]:mt-4 [@media(min-width:64rem)_and_(max-height:68rem)]:gap-3">
          {mode === 'signup' && <label className="grid gap-2 text-sm font-bold">First name<input name="name" autoComplete="given-name" className={field} placeholder="What should your coach call you?" required /></label>}
          <label className="grid gap-2 text-sm font-bold">Email address<input name="email" type="email" autoComplete="email" inputMode="email" className={field} placeholder="you@example.com" required /></label>
          <label className="grid gap-2 text-sm font-bold"><span className="flex items-center justify-between"><span>Password</span>{mode === 'signin' && <span className="text-xs font-normal text-accent">8+ characters</span>}</span><input name="password" type="password" minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className={field} placeholder={mode === 'signin' ? 'Enter your password' : 'Create at least 8 characters'} required /></label>
          <button disabled={submitting} className={`${darkButton} group mt-1 w-full overflow-hidden shadow-[0_14px_32px_rgba(69,52,33,.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(69,52,33,.26)] disabled:translate-y-0 disabled:opacity-60`}>{submitting ? <><span className="size-4 animate-spin rounded-full border-2 border-cream/30 border-t-cream" />Opening your plan…</> : <>{mode === 'signin' ? 'Open my plan' : 'Create my plan'} <span className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrow" size={17} /></span></>}</button>
        </form>
        {config.google && <><div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.14em] text-accent [@media(min-width:64rem)_and_(max-height:68rem)]:my-3.5"><span className="h-px flex-1 bg-espresso/10" />or continue with<span className="h-px flex-1 bg-espresso/10" /></div><button type="button" onClick={startGoogle} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-espresso/12 bg-white text-sm font-bold shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-espresso/25 hover:shadow-md"><span className="grid size-7 place-items-center rounded-full bg-card font-extrabold">G</span> Google</button></>}
        </>}
        {notice && <p role="alert" aria-live="polite" className="mt-4 flex items-start gap-3 rounded-2xl border border-accent/10 bg-amber/45 p-4 text-sm leading-relaxed motion-safe:animate-arrive"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-espresso text-[10px] font-bold text-cream">!</span>{notice}</p>}
        <Link to="/onboarding" className="group mt-5 flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-accent transition hover:text-espresso [@media(min-width:64rem)_and_(max-height:68rem)]:mt-2">Explore Ascended <span className="transition-transform group-hover:translate-x-1"><Icon name="arrow" size={15}/></span></Link>
      </div>
      <p className="mx-auto max-w-[460px] text-center text-[11px] leading-relaxed text-accent/70">By continuing, you agree to the Ascended terms and privacy policy.</p>
    </section>
    <section className="relative hidden min-h-dvh overflow-hidden bg-espresso lg:block">
      <CharacterImage src="/images/coaches/lineup.webp" alt="The Ascended coaching team" className="absolute inset-0 size-full motion-safe:animate-coach-shot" />
      <div className="absolute inset-0 bg-linear-to-t from-[#21160f] via-transparent to-[#21160f]/15" />
      <div className="absolute top-8 right-8 rounded-full border border-cream/15 bg-cream/10 px-4 py-2 text-xs font-bold text-cream backdrop-blur-xl">Built for real life</div>
      <div className="absolute right-8 bottom-8 left-8 rounded-[30px] border border-cream/10 bg-[#261b12]/82 p-7 text-cream shadow-[0_26px_80px_rgba(0,0,0,.25)] backdrop-blur-2xl xl:p-9">
        <p className="font-script text-3xl text-amber">No more decision fatigue.</p><h2 className="mt-2 max-w-2xl text-[clamp(2rem,3vw,3.4rem)] leading-[1.02] font-medium tracking-[-.045em]">Know what workout to do next.</h2>
        <div className="mt-7 grid gap-2 xl:grid-cols-3">{authBenefits.map((benefit, index) => <div key={benefit} className="flex items-center gap-3 rounded-2xl bg-cream/8 p-3.5"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber text-xs font-extrabold text-espresso">{index + 1}</span><span className="text-xs font-bold leading-snug text-cream/75">{benefit}</span></div>)}</div>
      </div>
      <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-amber/10 blur-3xl motion-safe:animate-pulse" />
    </section>
  </main>
}

const goals = ['Build strength', 'Get consistent', 'Learn the basics']
const equipment: Equipment[] = ['Full gym', 'Dumbbells', 'Bodyweight']

export function OnboardingPage() {
  return <OnboardingExperience />
}

export function TodayPage() {
  return <TodayExperience />
}

export function WorkoutPage() {
  return <WorkoutExperience />
}

export function LibraryPage() {
  const { program } = useAppState()
  const [filter, setFilter] = useState('All')
  const filters = ['All', ...new Set(program.library.map(item => item.category))]
  const items = filter === 'All' ? program.library : program.library.filter(item => item.category === filter)
  return <><p className={eyebrow}>Movement library</p><h1 className={`mt-2 ${title}`}>Strength, mobility, yoga, and recovery for the day you have.</h1><div className="mt-7 flex gap-2 overflow-x-auto pb-2">{filters.map(item => <button type="button" key={item} onClick={() => setFilter(item)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${filter === item ? 'bg-espresso text-cream' : 'bg-cream'}`}>{item}</button>)}</div><div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <article key={item.id} className="overflow-hidden rounded-[24px] bg-cream"><CharacterImage src={item.image} alt={`${item.coach} demonstrating ${item.title}`} className="aspect-[1.2]" /><div className="p-5"><p className="text-xs font-bold text-accent">{item.category} · {item.duration} min</p><h2 className="mt-2 text-2xl font-medium tracking-[-.035em]">{item.title}</h2><div className="mt-5 flex items-center justify-between"><span className="text-xs font-bold">{item.coach} · {item.level}</span><Link to="/app/workout" className="grid size-11 place-items-center rounded-full bg-espresso text-cream" aria-label={`Open ${item.title}`}><Icon name="play" size={17}/></Link></div></div></article>)}</div></>
}

export function ProgressPage() {
  return <ProgressExperience />
}

export function TraineePage() {
  return <TraineeExperience />
}

function SettingChoice({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<select value={value} onChange={event => onChange(event.target.value)} className={field}>{options.map(option => <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>)}</select></label>
}

export function CoachPage() {
  return <CoachExperience />
}

function billingMessage(error: unknown) {
  const message = getErrorMessage(error)
  return message === 'billing_not_configured' ? 'Billing is not available yet. Try again later.' : message
}

export function AccountPage() {
  const { account, authStatus, config, hasPaidAccess, openBillingPortal, profile, refreshAccount, saveError, saveStatus, setProfile, signout, startCheckout } = useAppState()
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const [billingBusy, setBillingBusy] = useState<'' | 'yearly' | 'monthly' | 'portal'>('')
  const [billingError, setBillingError] = useState('')
  const [confirming, setConfirming] = useState(() => search.get('billing') === 'return')
  const confirmAttempts = useRef(0)
  useEffect(() => {
    if (search.has('billing')) setSearch({}, { replace: true })
  }, [search, setSearch])
  // The Stripe webhook can land a few seconds after the redirect back, so re-read /me until the membership appears.
  useEffect(() => {
    if (!confirming) return
    if (hasPaidAccess) {
      setConfirming(false)
      return
    }
    if (authStatus !== 'authenticated') return
    const timer = window.setInterval(() => {
      confirmAttempts.current += 1
      refreshAccount().catch(() => undefined)
      if (confirmAttempts.current >= 10) setConfirming(false)
    }, 2000)
    return () => window.clearInterval(timer)
  }, [authStatus, confirming, hasPaidAccess])
  const updateSettings = (patch: Partial<ProfilePayload['settings']>) => setProfile(previous => ({ ...previous, settings: { ...previous.settings, ...patch } }))
  async function checkout(plan: 'yearly' | 'monthly') {
    setBillingError('')
    setBillingBusy(plan)
    try {
      await startCheckout(plan)
    } catch (error) {
      setBillingError(billingMessage(error))
      setBillingBusy('')
    }
  }
  async function portal() {
    setBillingError('')
    setBillingBusy('portal')
    try {
      await openBillingPortal()
    } catch (error) {
      setBillingError(`We couldn't open billing right now. ${billingMessage(error)}`)
      setBillingBusy('')
    }
  }
  async function logout() {
    setBillingError('')
    try {
      await signout()
      navigate('/auth', { replace: true })
    } catch (error) {
      setBillingError(getErrorMessage(error))
      navigate('/auth', { replace: true })
    }
  }
  const entitlement = account?.ent
  const showMembership = Boolean(entitlement && (hasPaidAccess || !['canceled', 'incomplete_expired'].includes(entitlement.status)))
  return <><div className="flex flex-wrap items-end justify-between gap-4"><div><p className={eyebrow}>Account</p><h1 className={`mt-2 ${title}`}>Your plan, your preferences.</h1></div><span className={`rounded-full px-3 py-2 text-xs font-bold ${saveStatus === 'error' ? 'bg-[#f7d5cb]' : 'bg-cream'}`}>{authStatus === 'guest' ? 'Not signed in' : saveStatus === 'saving' ? 'Saving…' : saveStatus === 'error' ? 'Save failed' : 'Synced across devices'}</span></div>{saveError && <p role="alert" className="mt-4 rounded-xl bg-[#f7d5cb] p-4 text-sm">{saveError}</p>}<div className="mt-7 grid gap-5 lg:grid-cols-[1fr_.65fr]"><section className={card}><h2 className="text-2xl font-medium">Profile</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold">Name<input value={profile.name} onChange={event => setProfile(previous => ({ ...previous, name: event.target.value }))} className={field} /></label><label className="grid gap-2 text-sm font-bold">Email<input value={account?.email ?? profile.email} readOnly className={`${field} opacity-60`} /></label><SettingChoice label="Goal" value={profile.preferences.goal} options={goals} onChange={goal => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, goal } }))} /><SettingChoice label="Equipment" value={profile.preferences.equipment} options={equipment} onChange={value => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, equipment: value as Equipment } }))} /></div><p className="mt-5 text-xs leading-relaxed text-accent">{authStatus === 'authenticated' ? 'Changes save automatically.' : 'Sign in to save changes across devices.'}</p></section><div className="grid gap-5"><section className={card}><h2 className="text-2xl font-medium">Notifications</h2><div className="mt-4 grid gap-2"><Toggle label="Workout reminders" checked={profile.settings.workoutReminders} onChange={workoutReminders => updateSettings({ workoutReminders })} /><Toggle label="Weekly progress summary" checked={profile.settings.weeklySummary} onChange={weeklySummary => updateSettings({ weeklySummary })} /><Toggle label="Reduce motion" checked={profile.settings.reducedMotion} onChange={reducedMotion => updateSettings({ reducedMotion })} /></div></section>{showMembership && entitlement ? <section className="rounded-[24px] bg-amber p-6"><p className="text-xs font-bold uppercase tracking-[.14em]">Ascended{entitlement.plan ? ` ${entitlement.plan}` : ''}</p><p className="mt-3 text-3xl font-medium capitalize">{entitlement.status.replace(/_/g, ' ')}</p>{entitlement.periodEnd && <p className="mt-2 text-sm leading-relaxed">{entitlement.status === 'canceled' ? 'Your access continues' : 'Current billing period ends'} on {new Date(entitlement.periodEnd).toLocaleDateString()}.</p>}{config.billing && <button type="button" disabled={Boolean(billingBusy)} onClick={portal} className={`${darkButton} mt-5 w-full disabled:opacity-50`}>{billingBusy === 'portal' ? 'Opening…' : 'Manage billing'}</button>}</section> : config.billing && authStatus === 'authenticated' ? <section className="rounded-[24px] bg-amber p-6"><p className="text-xs font-bold uppercase tracking-[.14em]">Choose your membership</p><div className="mt-4 grid gap-2"><button type="button" disabled={Boolean(billingBusy)} onClick={() => checkout('yearly')} className="rounded-2xl bg-espresso p-4 text-left text-cream disabled:opacity-50"><span className="text-xs font-bold text-amber">BEST VALUE</span><strong className="mt-1 block text-2xl">$59.99 / year</strong><span className="text-xs text-cream/60">About $5 per month</span></button><button type="button" disabled={Boolean(billingBusy)} onClick={() => checkout('monthly')} className="rounded-2xl bg-cream/75 p-4 text-left disabled:opacity-50"><strong className="block text-xl">$9.99 / month</strong><span className="text-xs text-accent">Cancel through the billing portal</span></button></div>{entitlement?.stripeCustomerId && <button type="button" disabled={Boolean(billingBusy)} onClick={portal} className="mt-4 text-sm font-bold underline underline-offset-4 disabled:opacity-50">{billingBusy === 'portal' ? 'Opening…' : 'Past invoices and billing details'}</button>}</section> : null}{confirming && <p role="status" className="rounded-xl bg-card p-4 text-sm">Confirming your membership…</p>}{billingError && <p role="alert" className="rounded-xl bg-[#f7d5cb] p-4 text-sm">{billingError}</p>}<button type="button" onClick={logout} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso text-sm font-bold text-cream"><Icon name="logout" size={18}/> {authStatus === 'authenticated' ? 'Sign out' : 'Return to sign in'}</button></div></div></>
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
