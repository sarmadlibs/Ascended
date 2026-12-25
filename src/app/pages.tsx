import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import LandingPage from '../App'
import { primaryCoaches } from '../characters'
import { getErrorMessage, useAppState } from './AppState'
import CoachExperience from './CoachExperience'
import OnboardingExperience from './OnboardingExperience'
import ProgressExperience from './ProgressExperience'
import TodayExperience from './TodayExperience'
import WorkoutExperience from './WorkoutExperience'
import TraineeExperience from './TraineeExperience'
import type { Equipment, ProfilePayload } from './models'
import { CharacterImage, Icon, Logo, PageHeading, card, darkButton, eyebrow, secondaryButton, title } from './ui'
import { moves } from './Wellness'

export { LandingPage }

const field = 'min-h-13 w-full rounded-xl border border-espresso/10 bg-card px-4 text-base font-semibold outline-none transition focus:border-accent focus:ring-2 focus:ring-amber'
const authBenefits = ['A plan built around your real week', 'Sessions that adapt when life changes', 'Progress without guilt or punishment']

export function AuthPage() {
  const { account, authStatus, authError, config, profile, signin, signout, signup, startGoogle } = useAppState()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [mode, setMode] = useState<'signin' | 'signup'>(() => search.get('mode') === 'signup' ? 'signup' : 'signin')
  const [showPassword, setShowPassword] = useState(false)
  const plan = search.get('plan')
  const planQuery = plan === 'yearly' || plan === 'monthly' ? `?plan=${plan}` : ''
  const destination = (done: boolean) => done ? planQuery ? `/app/account${planQuery}` : '/app/today' : `/onboarding${planQuery}`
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
      navigate(destination(loadedProfile.onboardingComplete), { replace: true })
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
  const home = destination(profile.onboardingComplete)
  if (authStatus === 'loading' && !submitting) return <main className="grid min-h-dvh place-items-center bg-cream"><p role="status" className="text-sm font-bold">Checking your session…</p></main>
  return <main className="relative min-h-dvh overflow-hidden bg-cream text-ink lg:grid lg:grid-cols-[minmax(480px,.88fr)_minmax(540px,1.12fr)]">
    <div className="pointer-events-none absolute -top-48 -left-32 size-[420px] rounded-full bg-amber/20 blur-3xl lg:hidden" />
    <section className="relative z-10 flex min-h-dvh flex-col px-5 py-5 sm:px-9 sm:py-7 lg:px-[clamp(2.5rem,5vw,5.5rem)] lg:py-8 [@media(min-width:64rem)_and_(max-height:68rem)]:py-5">
      <div className="flex items-center justify-between"><Link to="/" className="w-fit transition-transform duration-300 hover:-translate-y-0.5"><Logo /></Link><Link to="/" className="rounded-full border border-espresso/10 bg-cream/70 px-4 py-2.5 text-xs font-bold text-accent backdrop-blur-md transition hover:border-espresso/25 hover:text-espresso">Back home</Link></div>
      <div className="mx-auto my-auto w-full max-w-[460px] py-10 sm:py-14 lg:py-8 [@media(min-width:64rem)_and_(max-height:68rem)]:py-4">
        <div className="mb-7 flex items-center gap-3 lg:hidden"><div className="flex -space-x-2">{primaryCoaches.map(coach => <img key={coach.name} src={coach.image} alt="" className="size-9 rounded-full border-2 border-cream bg-card object-cover object-top" />)}</div><p className="text-xs font-bold leading-tight text-accent">Six coaches.<br/>Two specialists.</p></div>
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
        <div role="group" aria-label="Account access" className="relative mt-7 [@media(min-width:64rem)_and_(max-height:68rem)]:mt-5 grid grid-cols-2 rounded-2xl bg-card p-1.5">
          <span aria-hidden="true" className={`absolute inset-y-1.5 w-[calc(50%-6px)] rounded-xl bg-espresso shadow-[0_8px_24px_rgba(69,52,33,.18)] transition-transform duration-500 ease-fluid ${mode === 'signup' ? 'translate-x-full' : ''}`} />
          <button aria-pressed={mode === 'signin'} disabled={submitting} type="button" onClick={() => { setMode('signin'); setShowPassword(false); setNotice('') }} className={`relative z-10 min-h-11 rounded-xl text-sm font-bold transition-colors duration-300 ${mode === 'signin' ? 'text-cream' : 'text-accent'}`}>Sign in</button>
          <button aria-pressed={mode === 'signup'} disabled={submitting} type="button" onClick={() => { setMode('signup'); setShowPassword(false); setNotice('') }} className={`relative z-10 min-h-11 rounded-xl text-sm font-bold transition-colors duration-300 ${mode === 'signup' ? 'text-cream' : 'text-accent'}`}>Create account</button>
        </div>
        <form key={`form-${mode}`} onSubmit={submit} className="mt-6 grid gap-4 motion-safe:animate-auth-fields [@media(min-width:64rem)_and_(max-height:68rem)]:mt-4 [@media(min-width:64rem)_and_(max-height:68rem)]:gap-3">
          {mode === 'signup' && <label className="grid gap-2 text-sm font-bold">First name<input name="name" autoComplete="given-name" className={field} placeholder="What should your coach call you?" required /></label>}
          <label className="grid gap-2 text-sm font-bold">Email address<input name="email" type="email" autoComplete="email" inputMode="email" className={field} placeholder="you@example.com" required /></label>
          <div className="grid gap-2"><label htmlFor="auth-password" className="text-sm font-bold">Password</label><div className="relative"><input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} minLength={mode === 'signup' ? 8 : undefined} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className={`${field} pr-20`} placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'} required /><button type="button" aria-controls="auth-password" aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)} className="absolute top-1 right-1 min-h-11 rounded-lg px-3 text-sm font-bold text-accent">{showPassword ? 'Hide' : 'Show'}</button></div></div>
          <button disabled={submitting} className={`${darkButton} group mt-1 w-full overflow-hidden shadow-[0_14px_32px_rgba(69,52,33,.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(69,52,33,.26)] disabled:translate-y-0 disabled:opacity-60`}>{submitting ? <><span className="size-4 animate-spin rounded-full border-2 border-cream/30 border-t-cream" />Opening your plan…</> : <>{mode === 'signin' ? 'Open my plan' : 'Create my plan'} <span className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrow" size={17} /></span></>}</button>
        </form>
        {config.google && <><div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.14em] text-accent [@media(min-width:64rem)_and_(max-height:68rem)]:my-3.5"><span className="h-px flex-1 bg-espresso/10" />or continue with<span className="h-px flex-1 bg-espresso/10" /></div><button type="button" onClick={startGoogle} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-espresso/12 bg-white text-sm font-bold shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-espresso/25 hover:shadow-md"><span className="grid size-7 place-items-center rounded-full bg-card font-extrabold">G</span> Google</button></>}
        </>}
        {notice && <p role="alert" aria-live="polite" className="mt-4 flex items-start gap-3 rounded-2xl border border-accent/10 bg-amber/45 p-4 text-sm leading-relaxed motion-safe:animate-arrive"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-espresso text-[10px] font-bold text-cream">!</span>{notice}</p>}
        <Link to="/onboarding" className="group mt-5 flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-accent transition hover:text-espresso [@media(min-width:64rem)_and_(max-height:68rem)]:mt-2">Try without an account <span className="transition-transform group-hover:translate-x-1"><Icon name="arrow" size={15}/></span></Link>
      </div>
      <p className="mx-auto max-w-[460px] text-center text-sm leading-relaxed text-accent">We don’t assume you speak gym.</p>
    </section>
    <section className="relative hidden min-h-dvh overflow-hidden bg-espresso lg:block">
      <CharacterImage src="/images/coaches/team-lineup-transparent.webp" alt="The Ascended team" className="absolute inset-0 size-full motion-safe:animate-coach-shot" />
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
  const [query, setQuery] = useState('')
  const filters = ['All', ...new Set(moves.map(item => item.category))]
  const items = moves.filter(item => (filter === 'All' || item.category === filter) && `${item.label} ${item.category} ${item.cue}`.toLowerCase().includes(query.trim().toLowerCase()))
  const pictures: Record<string, string> = { chair: '/images/coaches/leo-squat.webp', slide: '/images/coaches/june-wall-slide.webp', walk: '/images/coaches/owen-rest.webp', reach: '/images/coaches/frank-stretch.webp' }
  return <><PageHeading label="Movement library" heading="Find a move that fits." description="Look up an exercise or choose something gentle. Every activity comes with plain-English steps and an optional timer." action={<Link to="/app/guides" className={darkButton}>Open Guide Builder <Icon name="arrow" size={16} /></Link>} />
    <section className={card}><label className="block text-sm font-bold" htmlFor="movement-search">Search activities</label><input id="movement-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try “wall”, “walk”, or “stretching”" className={`${field} mt-2 max-w-lg`} /><div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter activities">{filters.map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)} className={filter === item ? darkButton : secondaryButton}>{item}</button>)}</div></section>
    {!items.length && <div className={`${card} mt-5`} role="status"><h2 className="text-xl font-medium">No matching activities</h2><p className="mt-2 text-sm text-accent">Try a shorter search or clear the filters.</p><button type="button" className={`${secondaryButton} mt-3`} onClick={() => { setFilter('All'); setQuery('') }}>Clear filters</button></div>}
    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <article key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-espresso/10 bg-cream">{pictures[item.id] ? <CharacterImage src={pictures[item.id]} alt="" className="aspect-[2]" /> : <div aria-hidden="true" className="grid min-h-24 place-items-center bg-amber/25"><Icon name={item.category === 'Mental reset' ? 'spark' : 'mark'} size={35} /></div>}<div className="flex flex-1 flex-col p-5"><p className={eyebrow}>{item.category} · {item.seconds} sec</p><h2 className="mt-2 text-2xl font-medium tracking-[-.035em]">{item.label}</h2><p className="mt-3 grow text-sm leading-relaxed text-accent">{item.cue}</p><Link to={`/app/guides?focus=${encodeURIComponent(item.category)}&pick=${item.id}`} className={`${secondaryButton} mt-5 self-start`} aria-label={`Guide me through ${item.label}`}>Guide me through it <Icon name="arrow" size={16}/></Link></div></article>)}</div>
    {program.library.length > 0 && <section className={`${card} mt-5`}><h2 className="text-xl font-medium">Your plan’s movement topics</h2><p className="mt-2 text-sm text-accent">{[...new Set(program.library.map(item => item.category))].join(' · ')}</p><Link to="/app/plan" className={`${secondaryButton} mt-4`}>See my weekly plan</Link></section>}</>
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

export function AccountPage() {
  const { account, authStatus, config, openBillingPortal, profile, refreshAccount, saveStatus, setProfile, signout, startCheckout } = useAppState()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [billingBusy, setBillingBusy] = useState<'' | 'yearly' | 'monthly' | 'portal' | 'refresh'>('')
  const [billingError, setBillingError] = useState('')
  const [billingNotice, setBillingNotice] = useState('')
  const updateSettings = (patch: Partial<ProfilePayload['settings']>) => setProfile(previous => ({ ...previous, settings: { ...previous.settings, ...patch } }))
  async function checkout(plan: 'yearly' | 'monthly') {
    setBillingError('')
    setBillingBusy(plan)
    try {
      await startCheckout(plan)
    } catch (error) {
      setBillingError(getErrorMessage(error))
      setBillingBusy('')
    }
  }
  async function portal() {
    setBillingError('')
    setBillingBusy('portal')
    try {
      await openBillingPortal()
    } catch (error) {
      setBillingError(`We couldn't open billing right now. ${getErrorMessage(error)}`)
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
  async function refreshBilling() {
    setBillingBusy('refresh')
    setBillingError('')
    setBillingNotice('')
    try {
      const latest = await refreshAccount()
      setBillingNotice(latest.ent ? 'Membership status updated.' : 'We don’t see a membership yet. If you just checked out, check again in a moment.')
    } catch (error) {
      setBillingError(getErrorMessage(error))
    } finally {
      setBillingBusy('')
    }
  }
  return <><PageHeading label="Account & billing" heading="Make Ascended work for you." description="Manage your profile, membership, and how the app feels to use." action={authStatus === 'authenticated' ? <Link to="/app/rewards" className={`${secondaryButton} border-amber bg-amber/35`}><Icon name="spark" size={17} /> First Member</Link> : undefined} />
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="grid content-start gap-5"><section className={card}><h2 className="text-2xl font-medium">Your profile</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-bold">Name<input value={profile.name} onChange={event => setProfile(previous => ({ ...previous, name: event.target.value }))} className={field} autoComplete="given-name" maxLength={60} /></label><label className="grid gap-2 text-sm font-bold">Email<input value={account?.email ?? profile.email} placeholder="Not signed in" readOnly className={field} /></label><SettingChoice label="Goal" value={profile.preferences.goal} options={goals} onChange={goal => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, goal } }))} /><SettingChoice label="Equipment" value={profile.preferences.equipment} options={equipment} onChange={value => setProfile(previous => ({ ...previous, preferences: { ...previous.preferences, equipment: value as Equipment } }))} /></div><p className="mt-4 text-sm text-accent">{authStatus === 'guest' ? 'Preview changes are temporary.' : saveStatus === 'saving' ? 'Saving your changes…' : saveStatus === 'error' ? 'Some changes have not synced.' : 'Profile changes save automatically.'}</p></section>
      <section className={card}><h2 className="text-2xl font-medium">App preferences</h2><div className="mt-4 grid gap-2"><Toggle label="Reduce motion" checked={profile.settings.reducedMotion} onChange={reducedMotion => updateSettings({ reducedMotion })} /></div><p className="mt-4 text-sm text-accent">Ascended also respects your device’s reduced-motion setting.</p></section></div>
      <div className="grid content-start gap-5"><section className={`${card} border-amber`}><p className={eyebrow}>Membership</p>
        {entitlement ? <><h2 className="mt-2 text-2xl font-medium capitalize">{entitlement.plan} plan · {entitlement.status.replace('_', ' ')}</h2><p className="mt-3 text-sm text-accent">{entitlement.status === 'canceled' ? 'Access end date' : 'Current billing period ends'}: {new Date(entitlement.periodEnd).toLocaleDateString()}.</p><button type="button" disabled={Boolean(billingBusy)} onClick={portal} className={`${darkButton} mt-5`}>{billingBusy === 'portal' ? 'Opening billing…' : 'Manage billing'}</button></> : config.billing && authStatus === 'authenticated' ? <><h2 className="mt-2 text-2xl font-medium">Choose your membership</h2><p className="mt-2 text-sm text-accent">The same features on both plans. Stripe shows the trial and billing terms before you confirm.</p><div className="mt-4 grid gap-2">{(['yearly', 'monthly'] as const).map(plan => <button type="button" key={plan} disabled={Boolean(billingBusy)} onClick={() => checkout(plan)} className={`min-h-16 rounded-xl border p-4 text-left text-sm font-bold disabled:opacity-60 ${search.get('plan') === plan ? 'border-accent bg-amber/45' : 'border-espresso/10 bg-card hover:border-accent'}`}>{billingBusy === plan ? 'Opening Stripe…' : plan === 'yearly' ? '$59.99 per year · Best value' : '$9.99 per month'}{search.get('plan') === plan && billingBusy !== plan && <span className="mt-1 block font-normal text-accent">Your selected plan</span>}</button>)}</div></> : <><h2 className="mt-2 text-2xl font-medium">{authStatus === 'guest' ? 'Sign in to see billing' : 'Checkout is unavailable right now'}</h2><p className="mt-3 text-sm text-accent">{authStatus === 'guest' ? 'Your preview doesn’t create a subscription.' : 'You can keep using your plan while checkout is unavailable.'}</p>{authStatus === 'guest' && <Link to="/auth" className={`${darkButton} mt-4`}>Sign in</Link>}</>}
        {authStatus === 'authenticated' && <button type="button" disabled={Boolean(billingBusy)} onClick={refreshBilling} className={`${secondaryButton} mt-4`}>{billingBusy === 'refresh' ? 'Checking…' : 'Refresh membership status'}</button>}
        {billingNotice && <p role="status" className="mt-4 text-sm text-accent">{billingNotice}</p>}{billingError && <p role="alert" className="mt-4 rounded-xl bg-amber/35 p-4 text-sm">{billingError}</p>}
      </section><button type="button" onClick={logout} className={`${secondaryButton} justify-self-start`}><Icon name="logout" size={18}/> {authStatus === 'authenticated' ? 'Sign out' : 'Leave preview'}</button></div>
    </div></>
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
