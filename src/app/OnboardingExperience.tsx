import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { primaryCoaches } from '../characters'
import { useAppState } from './AppState'
import type { Equipment, ProfilePayload } from './models'
import { CharacterImage, Icon, Logo, darkButton, secondaryButton } from './ui'
import { starterPlan } from './starterPlan'
import { TraineeLook, TraineeLookControls } from './TraineeLook'
import { CoachPicker, coachingVoices } from './CoachPicker'

const goals = [
  ['Build strength', 'Feel capable in and out of the gym'],
  ['Get consistent', 'Turn good intentions into a real rhythm'],
  ['Learn the basics', 'Know what to do and why it works'],
] as const
const experiences: ProfilePayload['preferences']['experience'][] = ['New to training', 'Getting back into it', 'Training regularly']
const barriers: ProfilePayload['preferences']['biggestBarrier'][] = ['Knowing what to do', 'Finding the time', 'Staying consistent']
const equipment: Equipment[] = ['Full gym', 'Dumbbells', 'Bodyweight']
const steps = ['Name', 'Goals', 'Schedule', 'Coach', 'Trainee', 'Review']
const field = 'min-h-14 w-full rounded-2xl border border-espresso/10 bg-card px-4 text-lg font-semibold outline-none transition focus:border-accent focus:ring-2 focus:ring-amber'

function Option({ active, children, detail, onClick, compact = false }: { active: boolean; children: ReactNode; detail?: string; onClick: () => void; compact?: boolean }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={`${compact ? 'min-h-11 rounded-full px-4 text-sm' : 'min-h-[72px] rounded-2xl p-4 text-left'} border transition-colors ${active ? 'border-espresso bg-espresso text-cream' : 'border-espresso/12 bg-card hover:border-accent'}`}><strong className="block">{children}</strong>{detail && <span className={`mt-1 block text-sm ${active ? 'text-cream' : 'text-accent'}`}>{detail}</span>}</button>
}

export default function OnboardingExperience() {
  const { authStatus, profile, program, setProfile, setProgram, signout } = useAppState()
  const [exiting, setExiting] = useState(false)
  async function exitSetup() {
    setExiting(true)
    if (authStatus === 'authenticated') await signout().catch(() => undefined)
    navigate('/')
  }
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState(profile)
  const stepRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (step === 0) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    stepRef.current?.focus({ preventScroll: true })
  }, [step])
  const coach = primaryCoaches.find(item => item.name === draft.coach.name) ?? primaryCoaches[0]
  const choose = <T extends keyof ProfilePayload>(key: T, value: ProfilePayload[T]) => setDraft(previous => ({ ...previous, [key]: value }))
  const next = () => setStep(value => Math.min(steps.length - 1, value + 1))
  const back = () => setStep(value => Math.max(0, value - 1))
  const finish = () => {
    const ready = { ...draft, name: draft.name.trim(), trainee: { ...draft.trainee, name: draft.trainee.name.trim() || 'Trainee' }, onboardingComplete: true }
    setProgram(starterPlan(ready, program))
    setProfile(ready)
    const plan = search.get('plan')
    navigate(authStatus === 'authenticated' && (plan === 'monthly' || plan === 'yearly') ? `/app/account?plan=${plan}` : '/app/today', { replace: true })
  }
  const progress = (step + 1) / steps.length * 100

  return <main className="min-h-dvh overflow-hidden bg-cream text-ink">
    <div className="flex min-h-dvh">
      <aside className="relative hidden w-[225px] shrink-0 flex-col overflow-hidden border-r border-espresso/10 bg-card p-6 lg:flex">
        <Logo />
        <ol className="mt-12 grid gap-1">{steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${index === step ? 'bg-amber' : 'text-accent'}`}><span className="grid size-7 place-items-center rounded-full border border-current">{index < step ? <Icon name="check" size={13} /> : index + 1}</span>{label}</li>)}</ol>
        <div className="mt-8 rounded-2xl bg-cream p-4"><p className="text-sm font-bold">No perfect week required.</p><p className="mt-2 text-sm leading-relaxed text-accent">You can change your preferences later.</p></div>
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-64 rounded-full bg-amber/10 blur-3xl" />
      </aside>
      <div className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-1 flex-col">
        <header className="flex min-h-20 flex-wrap items-center justify-between gap-2 px-5 sm:px-8"><div className="lg:hidden"><Logo /></div><p className="text-sm font-bold text-accent" role="status">Step {step + 1} of {steps.length} · {steps[step]}</p><button type="button" disabled={exiting} onClick={exitSetup} className={secondaryButton}>{exiting ? 'Leaving…' : 'Exit setup'}</button></header>
        <div role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1} className="mx-5 h-1.5 overflow-hidden rounded-full bg-card sm:mx-8"><div className="h-full rounded-full bg-amber transition-[width] duration-500 ease-fluid" style={{ width: `${progress}%` }} /></div>
        <section key={step} ref={stepRef} tabIndex={-1} aria-label={`${steps[step]} setup`} className={`grid flex-1 items-center gap-8 px-5 py-8 focus:outline-none motion-safe:animate-stage-in sm:px-8 lg:px-10 ${step === 3 || step === 4 ? '' : 'lg:grid-cols-[minmax(0,1.1fr)_minmax(260px,.9fr)]'}`}>
          <div className={`mx-auto w-full ${step === 3 || step === 4 ? 'max-w-5xl' : 'max-w-2xl'}`}>
            {step === 0 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">60 seconds to clarity</p><h1 className="mt-4 text-balance text-[clamp(3rem,7vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">Let’s make training feel obvious.</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-accent">First, what should your coach call you?</p><label className="mt-8 block"><span className="sr-only">First name</span><input value={draft.name} onChange={event => choose('name', event.target.value)} autoFocus placeholder="Your first name" className={field} /></label></>}
            {step === 1 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your direction</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">What would make this worth it?</h1><div className="mt-8 grid gap-2">{goals.map(([goal, detail]) => <Option key={goal} active={draft.preferences.goal === goal} detail={detail} onClick={() => choose('preferences', { ...draft.preferences, goal })}>{goal}</Option>)}</div><p className="mt-7 text-sm font-bold text-accent">Where are you starting?</p><div className="mt-3 flex flex-wrap gap-2">{experiences.map(experience => <Option compact key={experience} active={draft.preferences.experience === experience} onClick={() => choose('preferences', { ...draft.preferences, experience })}>{experience}</Option>)}</div></>}
            {step === 2 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your real week</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">Build around reality.</h1><p className="mt-7 text-sm font-bold text-accent">What usually gets in the way?</p><div className="mt-3 flex flex-wrap gap-2">{barriers.map(barrier => <Option compact key={barrier} active={draft.preferences.biggestBarrier === barrier} onClick={() => choose('preferences', { ...draft.preferences, biggestBarrier: barrier })}>{barrier}</Option>)}</div><div className="mt-7 grid gap-7"><div><p className="text-sm font-bold text-accent">Equipment</p><div className="mt-3 flex flex-wrap gap-2">{equipment.map(item => <Option compact key={item} active={draft.preferences.equipment === item} onClick={() => choose('preferences', { ...draft.preferences, equipment: item })}>{item}</Option>)}</div></div><div><p className="text-sm font-bold text-accent">Time per session</p><div className="mt-3 flex flex-wrap gap-2">{[15,25,35].map(minutes => <Option compact key={minutes} active={draft.preferences.workoutMinutes === minutes} onClick={() => choose('preferences', { ...draft.preferences, workoutMinutes: minutes })}>{minutes} min</Option>)}</div></div></div><p className="mt-7 text-sm font-bold text-accent">Days that could work</p><div className="mt-3 grid grid-cols-7 gap-1.5">{['S','M','T','W','T','F','S'].map((label, day) => <button type="button" key={`${label}-${day}`} onClick={() => choose('preferences', { ...draft.preferences, trainingDays: draft.preferences.trainingDays.includes(day) ? draft.preferences.trainingDays.filter(item => item !== day) : [...draft.preferences.trainingDays, day] })} className={`h-11 rounded-xl text-xs font-bold transition ${draft.preferences.trainingDays.includes(day) ? 'bg-espresso text-cream' : 'bg-card hover:bg-amber'}`}>{label}</button>)}</div></>}
            {step === 3 && <><p className="text-sm font-bold uppercase tracking-[.14em] text-accent">Your coach</p><h1 className="mt-3 text-balance text-[clamp(2.65rem,6vw,5rem)] leading-[.98] font-medium tracking-[-.06em]">Find someone in your corner.</h1><p className="mt-3 max-w-xl leading-relaxed text-accent">Choose what you want help with, then try a coaching voice. You can change either later.</p><div className="mt-6"><CoachPicker name={draft.coach.name} tone={draft.coach.tone} onChoose={item => choose('coach', { ...draft.coach, name: item.name })} onTone={tone => choose('coach', { ...draft.coach, tone })} /></div></>}
            {step === 4 && <>
              <p className="text-sm font-bold uppercase tracking-[.14em] text-accent">Make it yours</p>
              <h1 className="mt-3 text-balance text-[clamp(2.65rem,6vw,5rem)] leading-[.98] font-medium tracking-[-.06em]">Meet your trainee.</h1>
              <p className="mt-3 max-w-xl leading-relaxed text-accent">Pick a look that feels right for you. You can change it anytime without losing progress.</p>
              <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] md:gap-8">
                <TraineeLook name={draft.trainee.name} appearance={draft.trainee.appearance} className="mx-auto w-full max-w-[185px] sm:max-w-[235px] md:max-w-[390px]" />
                <div className="grid gap-5 md:py-2">
                  <TraineeLookControls appearance={draft.trainee.appearance} onChange={patch => setDraft(previous => ({ ...previous, trainee: { ...previous.trainee, appearance: { ...previous.trainee.appearance, ...patch } } }))} />
                  <label className="grid gap-2 text-sm font-bold">Trainee name<input value={draft.trainee.name} maxLength={40} onChange={event => choose('trainee', { ...draft.trainee, name: event.target.value })} className={field} /></label>
                </div>
              </div>
            </>}
            {step === 5 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your plan is ready</p><h1 className="mt-4 text-balance text-[clamp(3rem,7vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">No more deciding what comes next.</h1><div className="mt-8 grid gap-2 sm:grid-cols-3">{[[`${draft.preferences.trainingDays.length}×`, 'sessions each week'],[`${draft.preferences.workoutMinutes}`, 'minutes per session'],[draft.preferences.equipment, 'your setup']].map(([value,label]) => <div key={label} className="rounded-2xl bg-card p-5"><strong className="block text-3xl font-medium tracking-[-.04em]">{value}</strong><span className="mt-1 block text-xs text-accent">{label}</span></div>)}</div><div className="mt-5 rounded-2xl bg-amber p-5"><p className="text-xs font-bold uppercase tracking-[.14em]">Week one focus</p><p className="mt-2 text-2xl font-medium">Learn the rhythm. Leave every session knowing you could come back.</p></div></>}
            {step === 2 && !draft.preferences.trainingDays.length && <p className="mt-4 text-sm text-accent">Choose at least one day. One is enough to start.</p>}
            <div className="mt-8 flex flex-wrap items-center gap-3">{step > 0 && <button type="button" onClick={back} className={secondaryButton}>Back</button>}<button type="button" disabled={exiting || (step === 0 && !draft.name.trim()) || (step === 2 && !draft.preferences.trainingDays.length)} onClick={step === steps.length - 1 ? finish : next} className={darkButton}>{step === steps.length - 1 ? 'Open my plan' : 'Continue'} <Icon name="arrow" size={17} /></button>{(step === 3 || step === 4) && <button type="button" className={secondaryButton} onClick={next}>Decide later</button>}</div>
          </div>
          {step === 5 ? <TraineeLook name={draft.trainee.name} appearance={draft.trainee.appearance} className="mx-auto hidden w-full max-w-[360px] lg:block" /> : step !== 3 && step !== 4 && <div className="relative mx-auto hidden min-h-[380px] w-full max-w-xl overflow-hidden rounded-[24px] bg-card lg:block">
            <CharacterImage src={step === 0 ? '/images/coaches/team-lineup-transparent.webp' : coach.actionImage} alt={step === 0 ? 'The Ascended team' : `${coach.name}, Ascended coach`} className="absolute inset-0 size-full" />
            <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-[#281b12]/88 p-4 text-cream backdrop-blur-xl"><p className="text-sm font-bold text-amber">{step === 0 ? 'Your coaching team' : `${coach.name} · ${coachingVoices[draft.coach.tone].label}`}</p><p className="mt-1 text-sm leading-relaxed">{step === 0 ? 'Six coaches. Two specialists. One plan that feels like yours.' : coach.description}</p></div>
          </div>}
        </section>
      </div>
    </div>
  </main>
}
