import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import TraineeCharacter from '../TraineeCharacter'
import { primaryCoaches, type CoachTone } from '../characters'
import { useAppState } from './AppState'
import type { Equipment, ProfilePayload, TraineeAppearance } from './models'
import { CharacterImage, Icon, Logo } from './ui'

const goals = [
  ['Build strength', 'Feel capable in and out of the gym'],
  ['Get consistent', 'Turn good intentions into a real rhythm'],
  ['Learn the basics', 'Know what to do and why it works'],
] as const
const experiences: ProfilePayload['preferences']['experience'][] = ['New to training', 'Getting back into it', 'Training regularly']
const barriers: ProfilePayload['preferences']['biggestBarrier'][] = ['Knowing what to do', 'Finding the time', 'Staying consistent']
const equipment: Equipment[] = ['Full gym', 'Dumbbells', 'Bodyweight']
const colors = ['#FFC671', '#C4775A', '#6F8C7A', '#8A6B9E']
const tones: CoachTone[] = ['Supportive', 'Technical', 'Direct']
const steps = ['You', 'Direction', 'Reality', 'Coach', 'Trainee', 'Your plan']
const field = 'min-h-14 w-full rounded-2xl border border-espresso/10 bg-card px-4 text-lg font-semibold outline-none transition focus:border-accent focus:ring-2 focus:ring-amber'

function Option({ active, children, detail, onClick, compact = false }: { active: boolean; children: ReactNode; detail?: string; onClick: () => void; compact?: boolean }) {
  return <button type="button" onClick={onClick} className={`${compact ? 'min-h-11 rounded-full px-4 text-sm' : 'min-h-[72px] rounded-2xl p-4 text-left'} border transition-all duration-300 ${active ? 'border-espresso bg-espresso text-cream shadow-[0_12px_30px_rgba(69,52,33,.14)] motion-safe:animate-pop' : 'border-espresso/8 bg-card hover:-translate-y-0.5 hover:border-accent'}`}><strong className="block">{children}</strong>{detail && <span className={`mt-1 block text-xs ${active ? 'text-cream/60' : 'text-accent'}`}>{detail}</span>}</button>
}

export default function OnboardingExperience() {
  const { authStatus, profile, setProfile, signout } = useAppState()
  async function exitSetup() {
    if (authStatus === 'authenticated') await signout().catch(() => undefined)
    navigate('/')
  }
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState<'next' | 'back'>('next')
  const [draft, setDraft] = useState(profile)
  const coach = primaryCoaches.find(item => item.name === draft.coach.name) ?? primaryCoaches[0]
  const choose = <T extends keyof ProfilePayload>(key: T, value: ProfilePayload[T]) => setDraft(previous => ({ ...previous, [key]: value }))
  const next = () => {
    setDirection('next')
    setStep(value => Math.min(steps.length - 1, value + 1))
  }
  const back = () => {
    setDirection('back')
    setStep(value => Math.max(0, value - 1))
  }
  const finish = () => {
    setProfile({ ...draft, onboardingComplete: true })
    navigate('/app/today', { viewTransition: true })
  }
  const pose = (index: number) => coach.poses[index] ?? coach.actionImage
  const visual = step === 0 ? '/images/coaches/lineup.webp'
    : step === 1 ? pose(goals.findIndex(([goal]) => goal === draft.preferences.goal) + 1)
    : step === 2 ? pose(equipment.indexOf(draft.preferences.equipment) + 2)
    : pose([0, 3, 1][tones.indexOf(draft.coach.tone)] ?? 0)
  const progress = step / (steps.length - 1) * 100

  return <main className="min-h-dvh overflow-hidden bg-cream text-ink">
    <div className="flex min-h-dvh">
      <aside className="relative hidden w-[280px] shrink-0 flex-col overflow-hidden bg-espresso p-7 text-cream lg:flex">
        <Logo light />
        <div className="mt-16 grid gap-1">{steps.map((label, index) => <div key={label} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${index === step ? 'bg-cream/10 text-amber' : index < step ? 'text-cream' : 'text-cream/35'}`}><span className={`grid size-7 place-items-center rounded-full border text-[10px] ${index < step ? 'border-amber bg-amber text-espresso motion-safe:animate-pop' : 'border-current'}`}>{index < step ? <Icon name="check" size={13} /> : index + 1}</span>{label}</div>)}</div>
        <div className="mt-auto rounded-2xl bg-cream/8 p-4"><p className="text-xs font-bold text-amber">No judgment. No perfect week.</p><p className="mt-2 text-sm leading-relaxed text-cream/60">We’re building the plan around the life you actually have.</p></div>
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-64 rounded-full bg-amber/10 blur-3xl" />
      </aside>
      <div className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-1 flex-col">
        <header className="flex h-20 items-center justify-between px-5 sm:px-8 lg:justify-end"><div className="lg:hidden"><Logo /></div><button type="button" onClick={exitSetup} className="min-h-11 rounded-full bg-card px-4 text-xs font-bold">Exit setup</button></header>
        <div className="mx-5 h-1 overflow-hidden rounded-full bg-card sm:mx-8 lg:mx-12 xl:mx-16"><div className="h-full rounded-full bg-amber transition-[width] duration-700 ease-fluid" style={{ width: `${progress}%` }} /></div>
        <section key={step} className={`grid flex-1 items-center gap-8 px-5 py-8 ${direction === 'next' ? 'motion-safe:animate-step-next' : 'motion-safe:animate-step-back'} sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(330px,.92fr)] lg:px-12 xl:gap-14 xl:px-16`}>
          <div className="mx-auto w-full max-w-2xl">
            {step === 0 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">60 seconds to clarity</p><h1 className="mt-4 text-balance text-[clamp(3rem,7vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">Let’s make training feel obvious.</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-accent">First, what should your coach call you?</p><label className="mt-8 block"><span className="sr-only">First name</span><input value={draft.name} onChange={event => choose('name', event.target.value)} autoFocus placeholder="Your first name" className={field} /></label></>}
            {step === 1 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your direction</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">What would make this worth it?</h1><div className="mt-8 grid gap-2">{goals.map(([goal, detail]) => <Option key={goal} active={draft.preferences.goal === goal} detail={detail} onClick={() => choose('preferences', { ...draft.preferences, goal })}>{goal}</Option>)}</div><p className="mt-7 text-sm font-bold text-accent">Where are you starting?</p><div className="mt-3 flex flex-wrap gap-2">{experiences.map(experience => <Option compact key={experience} active={draft.preferences.experience === experience} onClick={() => choose('preferences', { ...draft.preferences, experience })}>{experience}</Option>)}</div></>}
            {step === 2 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your real week</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">Build around reality.</h1><p className="mt-7 text-sm font-bold text-accent">What usually gets in the way?</p><div className="mt-3 flex flex-wrap gap-2">{barriers.map(barrier => <Option compact key={barrier} active={draft.preferences.biggestBarrier === barrier} onClick={() => choose('preferences', { ...draft.preferences, biggestBarrier: barrier })}>{barrier}</Option>)}</div><div className="mt-7 grid gap-7"><div><p className="text-sm font-bold text-accent">Equipment</p><div className="mt-3 flex flex-wrap gap-2">{equipment.map(item => <Option compact key={item} active={draft.preferences.equipment === item} onClick={() => choose('preferences', { ...draft.preferences, equipment: item })}>{item}</Option>)}</div></div><div><p className="text-sm font-bold text-accent">Time per session</p><div className="mt-3 flex flex-wrap gap-2">{[15,25,35].map(minutes => <Option compact key={minutes} active={draft.preferences.workoutMinutes === minutes} onClick={() => choose('preferences', { ...draft.preferences, workoutMinutes: minutes })}>{minutes} min</Option>)}</div></div></div><p className="mt-7 text-sm font-bold text-accent">Days that could work</p><div className="mt-3 grid grid-cols-7 gap-1.5">{['S','M','T','W','T','F','S'].map((label, day) => <button type="button" key={`${label}-${day}`} onClick={() => choose('preferences', { ...draft.preferences, trainingDays: draft.preferences.trainingDays.includes(day) ? draft.preferences.trainingDays.filter(item => item !== day) : [...draft.preferences.trainingDays, day] })} className={`h-11 rounded-xl text-xs font-bold transition ${draft.preferences.trainingDays.includes(day) ? 'bg-espresso text-cream motion-safe:animate-pop' : 'bg-card hover:bg-amber'}`}>{label}</button>)}</div></>}
            {step === 3 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Choose your coach</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">Pick the voice in your corner.</h1><div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5">{primaryCoaches.map(item => <button type="button" key={item.name} onClick={() => choose('coach', { name: item.name, tone: item.defaultTone })} className={`overflow-hidden rounded-2xl text-left transition hover:-translate-y-1 ${draft.coach.name === item.name ? 'ring-3 ring-amber motion-safe:animate-pop' : ''}`}><CharacterImage src={item.image} alt={item.name} className="aspect-[.85]" /><span className="block bg-card p-3 text-sm font-bold">{item.name}<small className="mt-0.5 block font-normal text-accent">{item.shortRole}</small></span></button>)}</div><p className="mt-7 text-sm font-bold text-accent">Set the tone</p><div className="mt-3 flex flex-wrap gap-2">{tones.map(tone => <Option compact key={tone} active={draft.coach.tone === tone} onClick={() => choose('coach', { ...draft.coach, tone })}>{tone}</Option>)}</div></>}
            {step === 4 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your evolving self</p><h1 className="mt-4 text-balance text-[clamp(2.8rem,6vw,5.3rem)] leading-[.95] font-medium tracking-[-.06em]">Choose who grows with you.</h1><label className="mt-7 grid gap-2 text-sm font-bold">Trainee name<input value={draft.trainee.name} onChange={event => choose('trainee', { ...draft.trainee, name: event.target.value })} className={field} /></label><p className="mt-5 text-sm font-bold text-accent">Trainee style</p><div className="mt-3 grid grid-cols-2 gap-3">{(['masculine','feminine'] as const).map(style => <button type="button" key={style} onClick={() => choose('trainee', { ...draft.trainee, appearance: { ...draft.trainee.appearance, characterStyle: style } })} className={`group overflow-hidden rounded-2xl text-left transition hover:-translate-y-1 ${draft.trainee.appearance.characterStyle === style ? 'ring-3 ring-amber motion-safe:animate-pop' : ''}`}><div className="relative aspect-[1.2] overflow-hidden bg-[#f8e5d7]"><img src={`/images/trainee/${style}-stage-1.png`} alt="" className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-105" /></div><span className="block bg-card p-3 text-sm font-bold">{style === 'masculine' ? 'Trainee A' : 'Trainee B'}<small className="mt-0.5 block font-normal text-accent">Same journey, your choice</small></span></button>)}</div><p className="mt-5 text-sm font-bold text-accent">Accent color</p><div className="mt-3 flex gap-3">{colors.map(color => <button type="button" key={color} aria-label={`Choose ${color}`} onClick={() => choose('trainee', { ...draft.trainee, appearance: { ...draft.trainee.appearance, color } })} className={`size-11 rounded-full border-4 border-cream shadow transition hover:scale-110 ${draft.trainee.appearance.color === color ? 'ring-3 ring-espresso motion-safe:animate-pop' : ''}`} style={{ backgroundColor: color }} />)}</div><p className="mt-5 text-sm leading-relaxed text-accent">Their posture, kit, and equipment evolve through consistency. Missed weeks never take progress away.</p></>}
            {step === 5 && <><p className="text-xs font-extrabold uppercase tracking-[.15em] text-accent">Your plan is ready</p><h1 className="mt-4 text-balance text-[clamp(3rem,7vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">No more deciding what comes next.</h1><div className="mt-8 grid gap-2 sm:grid-cols-3">{[[`${draft.preferences.trainingDays.length}×`, 'sessions each week'],[`${draft.preferences.workoutMinutes}`, 'minutes per session'],[draft.preferences.equipment, 'your setup']].map(([value,label]) => <div key={label} className="rounded-2xl bg-card p-5"><strong className="block text-3xl font-medium tracking-[-.04em]">{value}</strong><span className="mt-1 block text-xs text-accent">{label}</span></div>)}</div><div className="mt-5 rounded-2xl bg-amber p-5"><p className="text-xs font-bold uppercase tracking-[.14em]">Week one focus</p><p className="mt-2 text-2xl font-medium">Learn the rhythm. Leave every session knowing you could come back.</p></div></>}
            <div className="mt-9 flex items-center gap-3">{step > 0 && <button type="button" onClick={back} className="min-h-12 rounded-full bg-card px-5 text-sm font-bold">Back</button>}<button type="button" disabled={step === 0 && !draft.name.trim()} onClick={step === steps.length - 1 ? finish : next} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso px-7 text-sm font-bold text-cream transition hover:bg-accent disabled:opacity-35">{step === steps.length - 1 ? 'Enter Ascended' : 'Continue'} <Icon name="arrow" size={17} /></button></div>
          </div>
          <div className="relative mx-auto min-h-[420px] w-full max-w-xl overflow-hidden rounded-[32px] bg-card shadow-[0_30px_80px_rgba(69,52,33,.10)] [view-transition-name:coach-hero]">
            {step === 4 || step === 5 ? <TraineeCharacter name={draft.trainee.name || draft.name || 'You'} photo="" color={draft.trainee.appearance.color} stage={step === 5 ? 1 : 0} characterStyle={draft.trainee.appearance.characterStyle} variant="full" className="absolute inset-5" /> : <CharacterImage key={visual} src={visual} alt={step === 0 ? 'The Ascended coaching team' : `${coach.name}, Ascended coach`} className="absolute inset-0 size-full motion-safe:animate-coach-shot" />}
            <div className="absolute right-4 bottom-4 left-4 rounded-2xl bg-[#281b12]/88 p-4 text-cream backdrop-blur-xl"><p className="text-xs font-bold text-amber">{step === 0 ? 'YOUR COACHING TEAM' : `${coach.name.toUpperCase()} · ${draft.coach.tone.toUpperCase()}`}</p><p className="mt-1 text-sm leading-relaxed">{step === 0 ? 'Seven specialists. One plan that feels like yours.' : step === 5 ? `“Your first session is ready, ${draft.name}. I’ll handle what comes next.”` : coach.description}</p></div>
          </div>
        </section>
      </div>
    </div>
  </main>
}

