import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { characterBackgroundFor, primaryCoaches, specialists, type CoachTone } from './characters'
import TraineeCharacter from './TraineeCharacter'

type IconName = 'arrow' | 'check' | 'close' | 'clock' | 'gift' | 'home' | 'mark' | 'spark' | 'trend' | 'user'
type Equipment = 'Full gym' | 'Dumbbells' | 'Bodyweight'

const paths: Record<IconName, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  gift: <><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-4 0-5-1.5-5-3 0-1 1-2 2.2-2C11 2 12 4.5 12 7Zm0 0c4 0 5-1.5 5-3 0-1-1-2-2.2-2C13 2 12 4.5 12 7Z"/></>,
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  mark: <polygon fill="currentColor" stroke="none" points="0.82,17.74 7.16,10.00 9.20,12.10 13.01,6.26 17.15,11.47 18.78,10.22 23.20,16.65 21.32,16.65 18.85,13.98 17.33,14.41 14.32,10.97 11.17,15.09 12.94,16.90 11.51,17.58 7.23,13.73 3.74,16.97"/>,
  spark: <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>,
  trend: <path d="M4 17 9 12l4 3 7-8m-5 0h5v5"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.7-5 3.3-7 8-7s7.3 2 8 7"/></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

const rewards = [
  { points: 250, label: 'Recovery sample pack', detail: 'A curated supplement sampler', icon: '01' },
  { points: 600, label: 'One month gym membership', detail: 'At a participating gym', icon: '02' },
  { points: 1000, label: 'Annual training kit', detail: 'A premium member milestone', icon: '03' },
] as const

const nav = [
  ['Today', 'home'],
  ['Trainee', 'spark'],
  ['Progress', 'trend'],
  ['Rewards', 'gift'],
  ['Coach', 'user'],
] as const

type SavedState = {
  onboarded: boolean
  name: string
  goal: string
  equipment: Equipment
  minutes: number
  days: number[]
  coach: number
  coachName: string
  customCoach: string
  tone: CoachTone
  completed: string[]
  points: number
  streak: number
  traineeName: string
  traineeVibe: string
  traineeColor: string
  traineePhoto: string
}

const initialState: SavedState = {
  onboarded: false,
  name: '',
  goal: 'Build strength',
  equipment: 'Full gym',
  minutes: 35,
  days: [1, 3, 5],
  coach: 0,
  coachName: 'Marcus',
  customCoach: '',
  tone: 'Supportive',
  completed: [],
  points: 180,
  streak: 2,
  traineeName: '',
  traineeVibe: 'Focused',
  traineeColor: '#FFC671',
  traineePhoto: '',
}

const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const traineeStages = [
  { name: 'Starting out', threshold: 0, note: 'You made the decision to begin.' },
  { name: 'Building rhythm', threshold: 3, note: 'Your routine is becoming real.' },
  { name: 'Getting stronger', threshold: 6, note: 'Consistency is turning into capability.' },
  { name: 'In your element', threshold: 10, note: 'Training is part of how you live.' },
] as const
const traineeColors = ['#FFC671', '#C4775A', '#6F8C7A', '#8A6B9E']

function loadState(): SavedState {
  try {
    const saved = localStorage.getItem('ascended-product-demo')
    if (!saved) return initialState
    const raw = JSON.parse(saved)
    const parsed = { ...initialState, ...raw }
    const savedIndex = typeof raw.coachName === 'string' ? primaryCoaches.findIndex(item => item.name === raw.coachName) : -1
    const legacyIndex = parsed.coach === 4 ? primaryCoaches.findIndex(item => item.name === 'Frank') : parsed.coach
    const fallbackIndex = typeof legacyIndex === 'number' && Number.isFinite(legacyIndex) ? legacyIndex : 0
    const coachIndex = savedIndex >= 0 ? savedIndex : Math.max(0, Math.min(fallbackIndex, primaryCoaches.length - 1))
    return { ...parsed, coach: coachIndex, coachName: primaryCoaches[coachIndex].name }
  } catch {
    return initialState
  }
}

function workoutFor(equipment: Equipment, minutes: number) {
  const moves = equipment === 'Bodyweight'
    ? [['Chair squat', '2 × 10'], ['Incline push-up', '2 × 8'], ['Glute bridge', '2 × 12']]
    : equipment === 'Dumbbells'
      ? [['Dumbbell RDL', '3 × 8'], ['One-arm row', '3 × 10'], ['Goblet squat', '2 × 12']]
      : [['Barbell deadlift', '3 × 8'], ['Dumbbell row', '3 × 10'], ['Goblet squat', '3 × 12']]
  return minutes <= 15 ? moves.slice(0, 2) : moves
}

function resizePhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Could not open image'))
      image.onload = () => {
        const size = 420
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const context = canvas.getContext('2d')
        if (!context) return reject(new Error('Could not process image'))
        const scale = Math.max(size / image.width, size / image.height)
        const width = image.width * scale
        const height = image.height * scale
        context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export default function ProductDemo({ onExit, startAtTrainee = false }: { onExit: () => void; startAtTrainee?: boolean }) {
  const [state, setState] = useState<SavedState>(loadState)
  const [tab, setTab] = useState<(typeof nav)[number][0]>(startAtTrainee ? 'Trainee' : 'Today')
  const [step, setStep] = useState(startAtTrainee ? 4 : 0)
  const [workoutOpen, setWorkoutOpen] = useState(false)
  const [sessionDone, setSessionDone] = useState<number[]>([])
  const [readiness, setReadiness] = useState<'Good' | 'Tired' | 'Short on time'>('Good')
  const [customDraft, setCustomDraft] = useState('')
  const [celebrate, setCelebrate] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [photoError, setPhotoError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem('ascended-product-demo', JSON.stringify(state))
    } catch {
      setPhotoError('Browser storage is full. Remove the trainee photo and try again.')
    }
  }, [state])

  const coach = primaryCoaches[state.coach] ?? primaryCoaches[0]
  const coachName = state.customCoach || coach.name
  const recommendedMinutes = readiness === 'Short on time' ? 15 : readiness === 'Tired' ? 25 : state.minutes
  const moves = useMemo(() => workoutFor(state.equipment, recommendedMinutes), [state.equipment, recommendedMinutes])
  const workoutId = `week-${state.completed.length + 1}`
  const traineeScore = state.completed.length + state.streak
  const traineeStage = [...traineeStages].reverse().find(item => traineeScore >= item.threshold) ?? traineeStages[0]
  const traineeStageIndex = traineeStages.indexOf(traineeStage)
  const nextTraineeStage = traineeStages[traineeStageIndex + 1]

  function update(patch: Partial<SavedState>) {
    setState(previous => ({ ...previous, ...patch }))
  }

  function finishWorkout() {
    if (state.completed.includes(workoutId)) return
    update({
      completed: [...state.completed, workoutId],
      points: state.points + 40,
      streak: state.streak + 1,
    })
    setCelebrate(true)
    window.setTimeout(() => setCelebrate(false), 2400)
  }

  async function handlePhoto(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose a PNG, JPG, or WebP image.')
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setPhotoError('Choose an image smaller than 12 MB.')
      return
    }
    try {
      setPhotoError('')
      update({ traineePhoto: await resizePhoto(file) })
    } catch {
      setPhotoError('That image could not be processed. Try another one.')
    }
  }

  if (!state.onboarded) {
    return <div className="fixed inset-0 z-[100] overflow-y-auto bg-cream text-ink">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-wordmark text-xl font-extrabold tracking-[-0.06em]"><Icon name="mark" size={27} /> ascended</span>
          <button type="button" onClick={onExit} className="grid size-11 place-items-center rounded-full bg-card" aria-label="Close Ascended"><Icon name="close" /></button>
        </div>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-card"><div className="h-full rounded-full bg-amber transition-[width] duration-500 ease-fluid" style={{ width: `${(step + 1) / 5 * 100}%` }} /></div>
        <div className="mx-auto grid w-full max-w-2xl flex-1 content-center py-10">
          <div key={step} className="motion-safe:animate-stage-in">
            {step === 0 && <>
              <p className="text-sm font-semibold text-accent">Takes about 60 seconds</p>
              <h1 className="mt-3 text-balance text-[clamp(2.8rem,8vw,5.4rem)] leading-[1.02] font-medium tracking-[-0.05em]">No more guessing what to do.</h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-accent">Tell Ascended what your week looks like. We’ll turn it into one clear next step.</p>
              <label className="mt-8 grid gap-2 text-sm font-semibold">What should we call you?
                <input value={state.name} onChange={event => update({ name: event.target.value })} placeholder="Your first name" autoFocus className="min-h-14 rounded-xl bg-card px-4 text-lg" />
              </label>
            </>}
            {step === 1 && <>
              <p className="text-sm font-semibold text-accent">Your training setup</p>
              <h1 className="mt-3 text-balance text-[clamp(2.5rem,7vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.05em]">Make it fit real life.</h1>
              <div className="mt-8 grid gap-5">
                <ChoiceGroup label="Main goal" value={state.goal} options={['Build strength', 'Get consistent', 'Learn the basics']} onChange={value => update({ goal: value })} />
                <ChoiceGroup label="Equipment" value={state.equipment} options={['Full gym', 'Dumbbells', 'Bodyweight']} onChange={value => update({ equipment: value as Equipment })} />
                <ChoiceGroup label="Time per workout" value={`${state.minutes} min`} options={['15 min', '25 min', '35 min']} onChange={value => update({ minutes: Number(value.split(' ')[0]) })} />
              </div>
            </>}
            {step === 2 && <>
              <p className="text-sm font-semibold text-accent">Your week</p>
              <h1 className="mt-3 text-balance text-[clamp(2.5rem,7vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.05em]">When can you honestly train?</h1>
              <p className="mt-4 text-lg leading-relaxed text-accent">Pick days that are realistic. You can change them any time.</p>
              <div className="mt-8 grid grid-cols-7 gap-2" role="group" aria-label="Training days">
                {dayLabels.map((day, index) => <button key={`${day}-${index}`} type="button" aria-pressed={state.days.includes(index)} onClick={() => update({ days: state.days.includes(index) ? state.days.filter(item => item !== index) : [...state.days, index] })} className={`aspect-square rounded-full text-sm font-semibold transition-[background-color,transform] duration-300 ease-fluid motion-safe:active:scale-90 ${state.days.includes(index) ? 'bg-espresso text-cream' : 'bg-card'}`}>{day}</button>)}
              </div>
            </>}
            {step === 3 && <>
              <p className="text-sm font-semibold text-accent">Your coach</p>
              <h1 className="mt-3 text-balance text-[clamp(2.5rem,7vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.05em]">Choose who keeps you moving.</h1>
              <div className="mt-7 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {primaryCoaches.map((item, index) => <button key={item.name} type="button" aria-pressed={index === state.coach} onClick={() => update({ coach: index, coachName: item.name, customCoach: '', tone: item.defaultTone })} style={index === state.coach ? { boxShadow: `inset 0 -4px 0 ${item.accentColor}` } : undefined} className={`overflow-hidden rounded-xl text-left transition-[transform,background-color] duration-300 ease-fluid motion-safe:hover:-translate-y-1 ${index === state.coach ? 'bg-amber' : 'bg-card'}`}>
                  <img src={item.image} alt="" className="aspect-[0.85] w-full object-contain" style={{ backgroundColor: characterBackgroundFor(item.image) }} />
                  <span className="block p-2 text-sm font-semibold">{item.name}</span>
                </button>)}
              </div>
              <ChoiceGroup label="Coaching style" value={state.tone} options={['Supportive', 'Technical', 'Direct']} onChange={value => update({ tone: value as CoachTone })} />
            </>}
            {step === 4 && <>
              <p className="text-sm font-semibold text-accent">Your trainee</p>
              <h1 className="mt-3 text-balance text-[clamp(2.5rem,7vw,4.8rem)] leading-[1.02] font-medium tracking-[-0.05em]">Now create who trains beside you.</h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-accent">{coachName} coaches you both. Your trainee evolves through completed workouts and milestones—never body weight.</p>
              <div className="mt-7 grid items-center gap-6 sm:grid-cols-[180px_1fr]">
                <TraineeCharacter name={state.traineeName || state.name} photo={state.traineePhoto} color={state.traineeColor} stage={0} variant="full" className="mx-auto h-64 w-48" />
                <div className="grid gap-3">
                  <label className="grid gap-1.5 text-sm font-semibold">Trainee name
                    <input value={state.traineeName} onChange={event => update({ traineeName: event.target.value })} placeholder={`${state.name || 'Your'}'s trainee`} maxLength={30} className="min-h-12 rounded-xl bg-card px-4 text-base" />
                  </label>
                  <ChoiceGroup label="Energy" value={state.traineeVibe} options={['Focused', 'Bold', 'Calm']} onChange={value => update({ traineeVibe: value })} />
                  <fieldset><legend className="text-sm font-semibold">Training color</legend><div className="mt-2 flex gap-2">{traineeColors.map(color => <button key={color} type="button" aria-label={`Use color ${color}`} aria-pressed={state.traineeColor === color} onClick={() => update({ traineeColor: color })} className={`size-11 rounded-full border-4 ${state.traineeColor === color ? 'border-espresso' : 'border-cream'}`} style={{ backgroundColor: color }} />)}</div></fieldset>
                  <label className="inline-flex min-h-11 w-fit cursor-pointer items-center rounded-full bg-card px-4 text-sm font-semibold hover:bg-amber">Use my photo
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => handlePhoto(event.target.files?.[0])} className="sr-only" />
                  </label>
                  {photoError && <p role="alert" className="text-sm font-semibold text-accent">{photoError}</p>}
                  <p className="text-xs leading-relaxed text-accent">Optional. Add a photo for a more personal trainee, or keep the illustrated character.</p>
                </div>
              </div>
            </>}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 pb-2">
          <button type="button" onClick={() => step ? setStep(step - 1) : onExit()} className="min-h-12 rounded-full bg-card px-5 text-sm font-semibold">{step ? 'Back' : 'Exit'}</button>
          <button type="button" disabled={step === 0 && !state.name.trim() || step === 2 && !state.days.length} onClick={() => step < 4 ? setStep(step + 1) : update({ onboarded: true, traineeName: state.traineeName.trim() || `${state.name}'s trainee` })} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-espresso px-6 text-sm font-semibold text-cream disabled:bg-card disabled:text-accent">{step === 4 ? 'Meet my team' : 'Continue'} <Icon name="arrow" size={17} /></button>
        </div>
      </div>
    </div>
  }

  return <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#eee7da] text-ink">
    {celebrate && <div className="pointer-events-none fixed inset-0 z-[120] grid place-items-center bg-espresso/30 backdrop-blur-sm motion-safe:animate-arrive">
      <div className="rounded-2xl bg-amber p-7 text-center text-espresso"><Icon name="gift" size={42} /><p className="mt-3 text-3xl font-medium">+40 points</p><p className="mt-1 text-sm font-semibold">Workout complete. Reward progress updated.</p></div>
    </div>}
    <header className="sticky top-0 z-30 bg-[#eee7da]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between px-4 sm:px-8">
        <span className="inline-flex items-center gap-2 font-wordmark text-xl font-extrabold tracking-[-0.06em]"><Icon name="mark" size={27} /> ascended</span>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-card px-3 py-2 text-sm font-semibold sm:block">{state.points} pts</span>
          <button type="button" onClick={() => setSettingsOpen(true)} className="grid size-11 place-items-center rounded-full bg-cream" aria-label="Open preferences"><Icon name="user" /></button>
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-8 sm:pt-8 lg:pb-10">
      {tab === 'Today' && <div className="motion-safe:animate-arrive">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-semibold text-accent">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p><h1 className="mt-1 text-4xl font-medium tracking-[-0.045em] sm:text-5xl">Ready when you are, {state.name}.</h1></div>
          <p className="rounded-full bg-cream px-4 py-2 text-sm font-semibold">{state.streak} workout streak</p>
        </div>
        <section className="mt-6 grid overflow-hidden rounded-2xl bg-espresso text-cream lg:grid-cols-[1fr_0.9fr]">
          <div className="order-2 p-6 sm:p-9 lg:order-1 lg:p-12">
            <p className="text-sm font-semibold text-amber">Your next move</p>
            <h2 className="mt-3 text-balance text-[clamp(2.5rem,5vw,4.7rem)] leading-[1.02] font-medium tracking-[-0.045em]">{readiness === 'Tired' ? 'Keep the habit. Lower the load.' : readiness === 'Short on time' ? 'Two moves. Fifteen minutes.' : 'Full body strength.'}</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed">{coachName} adjusted this session for {recommendedMinutes} minutes with {state.equipment.toLowerCase()}.</p>
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="How do you feel today?">
              {(['Good', 'Tired', 'Short on time'] as const).map(option => <button key={option} type="button" aria-pressed={readiness === option} onClick={() => setReadiness(option)} className={`min-h-10 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${readiness === option ? 'bg-amber text-espresso' : 'bg-cream/10'}`}>{option}</button>)}
            </div>
            <button type="button" onClick={() => { setSessionDone([]); setWorkoutOpen(true) }} className="mt-6 inline-flex min-h-13 items-center gap-3 rounded-full bg-amber px-6 text-sm font-semibold text-espresso">Start workout <Icon name="arrow" size={18} /></button>
          </div>
          <div className="relative order-1 min-h-64 lg:order-2" style={{ backgroundColor: characterBackgroundFor(coach.actionImage) }}>
            <img src={coach.actionImage} alt={`${coachName}, your selected coach`} className="absolute inset-0 size-full object-contain motion-safe:animate-coach-shot" style={{ backgroundColor: characterBackgroundFor(coach.actionImage) }} />
            <div className="absolute top-3 right-3 flex items-center gap-2 rounded-full bg-cream/90 p-1.5 pr-3 text-espresso backdrop-blur-xl"><TraineeCharacter name={state.traineeName} photo={state.traineePhoto} color={state.traineeColor} stage={traineeStageIndex} className="size-11" /><span className="text-xs font-bold">{traineeStage.name}</span></div>
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#21170f]/80 p-4 backdrop-blur-xl"><p className="text-sm font-semibold text-amber">{coachName} · {state.tone}</p><p className="mt-1 text-sm leading-relaxed">{readiness === 'Good' ? 'Your last session looked controlled. We’ll keep the plan moving.' : readiness === 'Tired' ? 'We’ll keep the movement, cut one set, and leave something in the tank.' : 'We’ll protect the main work and remove everything optional.'}</p></div>
          </div>
        </section>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <section className="rounded-2xl bg-cream p-5 sm:p-7">
            <div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-accent">This week</p><h2 className="mt-1 text-2xl font-medium tracking-[-0.03em]">Three clear sessions</h2></div><span className="text-sm font-semibold">{state.completed.length}/3 done</span></div>
            <div className="mt-5 grid grid-cols-7 gap-2">
              {dayLabels.map((day, index) => <div key={`${day}-week-${index}`} className={`grid aspect-[0.75] place-items-center rounded-xl text-center text-sm font-semibold ${state.days.includes(index) ? index === new Date().getDay() ? 'bg-amber' : 'bg-card' : 'text-accent/50'}`}><span>{day}</span>{state.days.includes(index) && <span className="size-1.5 rounded-full bg-accent" />}</div>)}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-accent">If your week changes, check in on the day. Ascended will shorten or move the session instead of making you rebuild the plan.</p>
          </section>
          <section className="rounded-2xl bg-amber p-5 sm:p-7">
            <Icon name="gift" size={28} /><p className="mt-5 text-sm font-semibold">Next reward</p><h2 className="mt-1 text-2xl font-medium tracking-[-0.03em]">Recovery sample pack</h2><div className="mt-5 h-2 rounded-full bg-espresso/15"><div className="h-full rounded-full bg-espresso transition-[width] duration-700 ease-fluid" style={{ width: `${Math.min(100, state.points / 250 * 100)}%` }} /></div><p className="mt-2 text-sm font-semibold">{state.points} / 250 points</p>
          </section>
        </div>
      </div>}

      {tab === 'Trainee' && <ProductSection eyebrow="Your evolving self" title="Build the habit. Watch it show.">
        <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <section className="relative overflow-hidden rounded-2xl bg-espresso p-5 text-cream sm:p-7">
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-amber">Stage {traineeStageIndex + 1} of 4</p><h2 className="mt-1 text-3xl font-medium tracking-[-0.04em]">{state.traineeName}</h2></div><span className="rounded-full bg-cream/10 px-3 py-2 text-xs font-bold">{state.traineeVibe}</span></div>
            <TraineeCharacter name={state.traineeName} photo={state.traineePhoto} color={state.traineeColor} stage={traineeStageIndex} variant="full" className="mx-auto mt-5 h-[360px] w-full max-w-[280px] motion-safe:animate-arrive" />
            <div className="mt-5">
              <div className="flex justify-between text-xs font-semibold"><span>{traineeStage.name}</span><span>{nextTraineeStage ? `${traineeScore}/${nextTraineeStage.threshold}` : 'Top stage'}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream/15"><div className="h-full rounded-full bg-amber transition-[width] duration-700 ease-fluid" style={{ width: `${nextTraineeStage ? Math.min(100, traineeScore / nextTraineeStage.threshold * 100) : 100}%` }} /></div>
              <p className="mt-3 text-sm leading-relaxed text-cream/75">{nextTraineeStage ? `${nextTraineeStage.threshold - traineeScore} more logged ${nextTraineeStage.threshold - traineeScore === 1 ? 'session' : 'sessions'} unlocks ${nextTraineeStage.name.toLowerCase()}.` : 'You reached the top stage. New milestones unlock seasonal kit.'}</p>
            </div>
          </section>
          <div className="grid gap-5">
            <section className="rounded-2xl bg-cream p-5 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-accent">This week’s growth quests</p><h2 className="mt-1 text-2xl font-medium tracking-[-0.03em]">Three reasons to come back.</h2></div><span className="rounded-full bg-amber px-3 py-2 text-xs font-bold">Resets Monday</span></div>
              <div className="mt-5 grid gap-2">
                {[
                  { label: 'Complete three sessions', value: Math.min(3, state.completed.length), target: 3, reward: '+120 XP' },
                  { label: 'Train on a planned day', value: state.completed.length ? 1 : 0, target: 1, reward: 'Wrist wraps' },
                  { label: 'Build a realistic week', value: state.days.length ? 1 : 0, target: 1, reward: '+20 XP' },
                ].map(quest => <article key={quest.label} className="flex min-h-16 items-center gap-3 rounded-xl bg-card p-3"><span className={`grid size-9 shrink-0 place-items-center rounded-full ${quest.value >= quest.target ? 'bg-amber' : 'bg-cream'}`}>{quest.value >= quest.target ? <Icon name="check" size={17} /> : `${quest.value}/${quest.target}`}</span><span className="min-w-0 flex-1 text-sm font-semibold">{quest.label}</span><span className="shrink-0 text-xs font-bold text-accent">{quest.reward}</span></article>)}
              </div>
            </section>
            <section className="rounded-2xl bg-cream p-5 sm:p-7">
              <p className="text-sm font-semibold text-accent">Training kit</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{['Starter tee', 'Wrist wraps', 'Dumbbells', 'Gold badge'].map((item, index) => <article key={item} className={`rounded-xl p-3 ${index <= traineeStageIndex ? 'bg-amber' : 'bg-card text-accent'}`}><span className="text-xs font-bold">{index <= traineeStageIndex ? 'Unlocked' : `Stage ${index + 1}`}</span><p className="mt-5 text-sm font-semibold">{item}</p></article>)}</div>
            </section>
            <section className="rounded-2xl bg-amber p-5 sm:p-7">
              <div className="grid items-center gap-5 sm:grid-cols-[1fr_auto]"><div><p className="text-sm font-semibold">Customize your trainee</p><h2 className="mt-1 text-2xl font-medium">Still you. More capable.</h2><p className="mt-2 text-sm leading-relaxed">Appearance is yours. Progress comes only from showing up, never weight or measurements.</p></div><div className="flex flex-wrap gap-2">{traineeColors.map(color => <button key={color} type="button" aria-label={`Use color ${color}`} aria-pressed={state.traineeColor === color} onClick={() => update({ traineeColor: color })} className={`size-11 rounded-full border-4 ${state.traineeColor === color ? 'border-espresso' : 'border-cream'}`} style={{ backgroundColor: color }} />)}</div></div>
              <div className="mt-4 flex flex-wrap gap-2"><label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-espresso px-4 text-sm font-semibold text-cream">Use my photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => handlePhoto(event.target.files?.[0])} className="sr-only" /></label>{state.traineePhoto && <button type="button" onClick={() => update({ traineePhoto: '' })} className="min-h-11 rounded-full bg-cream px-4 text-sm font-semibold">Remove photo</button>}</div>
              {photoError && <p role="alert" className="mt-2 text-sm font-semibold">{photoError}</p>}
            </section>
          </div>
        </div>
      </ProductSection>}

      {tab === 'Progress' && <ProductSection eyebrow="Your progress" title="Proof that you’re showing up.">
        <div className="grid gap-4 sm:grid-cols-3">
          {[['Workouts', state.completed.length + 6, 'Three more than last month'], ['Current streak', `${state.streak} sessions`, 'Your longest is 5'], ['Strength trend', '+8%', 'Based on logged working sets']].map(([label, value, note]) => <article key={label} className="rounded-2xl bg-cream p-6"><p className="text-sm font-semibold text-accent">{label}</p><p className="mt-3 text-4xl font-medium tracking-[-0.04em]">{value}</p><p className="mt-2 text-sm text-accent">{note}</p></article>)}
        </div>
        <div className="mt-5 rounded-2xl bg-espresso p-6 text-cream sm:p-8"><p className="text-sm font-semibold text-amber">Four-week consistency</p><div className="mt-8 flex h-48 items-end gap-3">{[42, 63, 55, 82, 70, 91, 76, 100].map((height, index) => <div key={index} className="group flex h-full flex-1 items-end"><div className="w-full rounded-t-lg bg-amber/80 transition-[height,background-color] duration-700 ease-fluid hover:bg-amber" style={{ height: `${height}%` }} /></div>)}</div><div className="mt-3 flex justify-between text-xs text-cream/70"><span>Four weeks ago</span><span>This week</span></div></div>
        <section className="mt-5 overflow-hidden rounded-2xl bg-cream p-5 sm:p-8">
          <div className="grid items-center gap-7 sm:grid-cols-[190px_1fr]">
            <TraineeCharacter name={state.traineeName} photo={state.traineePhoto} color={state.traineeColor} stage={traineeStageIndex} variant="full" className="mx-auto h-64 w-48" />
            <div><p className="text-sm font-semibold text-accent">{state.traineeName} · Stage {traineeStageIndex + 1}</p><h2 className="mt-1 text-3xl font-medium tracking-[-0.04em]">{traineeStage.name}</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-accent">{traineeStage.note} Your trainee never loses a stage when life gets busy.</p>{nextTraineeStage ? <p className="mt-4 rounded-xl bg-card p-3 text-sm font-semibold">{nextTraineeStage.threshold - traineeScore} more logged {nextTraineeStage.threshold - traineeScore === 1 ? 'session' : 'sessions'} to unlock “{nextTraineeStage.name}”.</p> : <p className="mt-4 rounded-xl bg-amber p-3 text-sm font-semibold">Every new milestone now unlocks training-kit upgrades.</p>}</div>
          </div>
          <ol className="mt-7 grid grid-cols-4 gap-2">{traineeStages.map((stage, index) => <li key={stage.name} className={`rounded-xl p-3 text-center text-xs font-semibold sm:text-sm ${index <= traineeStageIndex ? 'bg-amber' : 'bg-card text-accent'}`}><span className="block text-lg">{index < traineeStageIndex ? '✓' : `0${index + 1}`}</span><span className="mt-1 block">{stage.name}</span></li>)}</ol>
        </section>
      </ProductSection>}

      {tab === 'Rewards' && <ProductSection eyebrow={`${state.points} points available`} title="Consistency should give something back.">
        <p className="max-w-xl text-base leading-relaxed text-accent">Turn completed sessions into meaningful rewards that make consistency feel good beyond the workout.</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">{rewards.map(reward => <article key={reward.points} className={`flex min-h-64 flex-col rounded-2xl p-5 ${state.points >= reward.points ? 'bg-amber' : 'bg-cream'}`}><span className="text-5xl font-medium text-accent/35">{reward.icon}</span><p className="mt-auto text-sm font-semibold">{reward.points} points</p><h2 className="mt-1 text-2xl font-medium tracking-[-0.03em]">{reward.label}</h2><p className="mt-2 text-sm text-accent">{reward.detail}</p></article>)}</div>
        <div className="mt-5 rounded-2xl bg-card p-6"><h2 className="text-xl font-semibold">How points work</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-accent">Complete a workout to earn 40 points. Your progress never reverses when life gets busy.</p></div>
      </ProductSection>}

      {tab === 'Coach' && <ProductSection eyebrow="Coach builder" title="A coach you’ll actually listen to.">
        <div className="grid gap-5 lg:grid-cols-[0.8fr_1fr]">
          <div className="relative min-h-96 overflow-hidden rounded-2xl" style={{ backgroundColor: characterBackgroundFor(coach.image) }}><img src={coach.image} alt="" className="absolute inset-0 size-full object-contain transition-all duration-700 ease-fluid" style={{ backgroundColor: characterBackgroundFor(coach.image) }} /><div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#21170f]/80 p-5 text-cream backdrop-blur-xl"><p className="text-sm font-semibold text-amber">{state.customCoach ? 'Custom concept' : coach.role}</p><h2 className="mt-1 text-4xl font-medium tracking-[-0.04em]">{coachName}</h2><p className="mt-2 text-sm">{state.tone} coaching</p></div></div>
          <div className="rounded-2xl bg-cream p-5 sm:p-7">
            <ChoiceGroup label="Character" value={state.customCoach || coach.name} options={primaryCoaches.map(item => item.name)} onChange={value => update({ coach: primaryCoaches.findIndex(item => item.name === value), customCoach: '' })} />
            <ChoiceGroup label="Voice" value={state.tone} options={['Supportive', 'Technical', 'Direct']} onChange={value => update({ tone: value as CoachTone })} />
            <form className="mt-6 grid gap-2" onSubmit={event => { event.preventDefault(); if (customDraft.trim()) update({ customCoach: customDraft.trim() }) }}>
              <label htmlFor="product-custom-coach" className="text-sm font-semibold">Build your own character concept</label>
              <input id="product-custom-coach" value={customDraft} onChange={event => setCustomDraft(event.target.value)} placeholder="e.g., Nova, a calm space captain" maxLength={48} className="min-h-12 rounded-xl bg-card px-4" />
              <button type="submit" disabled={!customDraft.trim()} className="mt-1 min-h-12 w-fit rounded-full bg-espresso px-5 text-sm font-semibold text-cream disabled:bg-card disabled:text-accent">Use this concept</button>
              <p className="mt-2 text-sm leading-relaxed text-accent">Name your character, choose their personality, and match them with the coaching voice you respond to best.</p>
            </form>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">{specialists.map(item => <article key={item.name} className="grid grid-cols-[120px_1fr] overflow-hidden rounded-2xl bg-cream"><img src={item.image} alt="" className="h-full min-h-40 w-full object-contain" style={{ backgroundColor: characterBackgroundFor(item.image) }} /><div className="flex flex-col justify-center p-4"><p className="text-sm font-semibold text-accent">{item.role}</p><h2 className="mt-1 text-2xl font-medium">{item.name}</h2><p className="mt-2 text-sm leading-relaxed text-accent">{item.description}</p></div></article>)}</div>
        <section className="mt-5 grid items-center gap-6 rounded-2xl bg-amber p-5 sm:grid-cols-[170px_1fr] sm:p-7">
          <TraineeCharacter name={state.traineeName} photo={state.traineePhoto} color={state.traineeColor} stage={traineeStageIndex} className="mx-auto size-40" />
          <div><p className="text-sm font-semibold">Your trainee</p><h2 className="mt-1 text-3xl font-medium">{state.traineeName}</h2><p className="mt-2 text-sm leading-relaxed">Training alongside you with {state.traineeVibe.toLowerCase()} energy, evolving whenever you show up.</p><div className="mt-4 flex flex-wrap gap-2"><label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-espresso px-4 text-sm font-semibold text-cream">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => handlePhoto(event.target.files?.[0])} className="sr-only" /></label>{state.traineePhoto && <button type="button" onClick={() => update({ traineePhoto: '' })} className="min-h-11 rounded-full bg-cream px-4 text-sm font-semibold">Remove photo</button>}</div>{photoError && <p role="alert" className="mt-2 text-sm font-semibold">{photoError}</p>}</div>
        </section>
      </ProductSection>}
    </main>

    <nav className="fixed inset-x-3 bottom-3 z-40 rounded-2xl bg-[#20170f]/92 p-1.5 text-cream backdrop-blur-xl lg:sticky lg:bottom-4 lg:mx-auto lg:mb-4 lg:max-w-xl" aria-label="Ascended navigation">
      <div className="grid grid-cols-5 gap-1">{nav.map(([label, icon]) => <button key={label} type="button" aria-current={tab === label ? 'page' : undefined} onClick={() => setTab(label)} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition-colors sm:flex-row sm:text-sm ${tab === label ? 'bg-amber text-espresso' : 'hover:bg-cream/10'}`}><Icon name={icon} size={17} /> {label}</button>)}</div>
    </nav>

    {workoutOpen && <div className="fixed inset-0 z-[110] overflow-y-auto bg-espresso text-cream motion-safe:animate-stage-in">
      <div className="mx-auto min-h-full max-w-2xl px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between"><span className="text-sm font-semibold text-amber">{coachName} · Live session</span><button type="button" onClick={() => setWorkoutOpen(false)} className="grid size-11 place-items-center rounded-full bg-cream/10" aria-label="Close workout"><Icon name="close" /></button></div>
        <div className="mt-8"><p className="text-sm font-semibold">{recommendedMinutes} minutes · {state.equipment}</p><h1 className="mt-2 text-5xl font-medium tracking-[-0.045em]">Today’s workout</h1><p className="mt-4 text-base leading-relaxed text-cream/75">{state.tone === 'Supportive' ? 'Move with control. A clean set counts more than a heavy one.' : state.tone === 'Technical' ? 'Keep the same tempo and range of motion on every working rep.' : 'Start the first set. Momentum comes after that.'}</p></div>
        <div className="mt-8 grid gap-3">{moves.map(([move, prescription], index) => <button key={move} type="button" aria-pressed={sessionDone.includes(index)} onClick={() => setSessionDone(previous => previous.includes(index) ? previous.filter(item => item !== index) : [...previous, index])} className={`flex min-h-20 items-center gap-4 rounded-2xl p-4 text-left transition-[background-color,transform] duration-300 ease-fluid motion-safe:active:scale-[.98] ${sessionDone.includes(index) ? 'bg-amber text-espresso' : 'bg-cream/10'}`}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream/15">{sessionDone.includes(index) ? <Icon name="check" size={18} /> : index + 1}</span><span className="flex-1 text-lg font-semibold">{move}</span><span className="text-sm font-semibold">{prescription}</span></button>)}</div>
        <button type="button" disabled={sessionDone.length !== moves.length || state.completed.includes(workoutId)} onClick={() => { finishWorkout(); setWorkoutOpen(false) }} className="mt-8 min-h-14 w-full rounded-full bg-amber px-6 text-sm font-semibold text-espresso disabled:bg-cream/10 disabled:text-cream/40">{state.completed.includes(workoutId) ? 'Workout already logged' : sessionDone.length === moves.length ? 'Finish and earn 40 points' : `Complete ${moves.length - sessionDone.length} more`}</button>
      </div>
    </div>}

    {settingsOpen && <div className="fixed inset-0 z-[115] grid place-items-end bg-espresso/45 p-3 backdrop-blur-sm sm:place-items-center" onMouseDown={event => { if (event.target === event.currentTarget) setSettingsOpen(false) }}>
      <section aria-labelledby="demo-settings-title" className="w-full max-w-md rounded-2xl bg-cream p-5 text-ink motion-safe:animate-stage-in sm:p-7">
        <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-accent">Your Ascended space</p><h2 id="demo-settings-title" className="mt-1 text-3xl font-medium tracking-[-0.04em]">Preferences</h2></div><button type="button" onClick={() => setSettingsOpen(false)} className="grid size-11 place-items-center rounded-full bg-card" aria-label="Close settings"><Icon name="close" /></button></div>
        <p className="mt-4 text-sm leading-relaxed text-accent">Manage your onboarding choices, trainee, workout progress, points, and coaching preferences.</p>
        <div className="mt-5 grid gap-2">
          <button type="button" onClick={() => setSettingsOpen(false)} className="min-h-12 rounded-full bg-espresso px-5 text-sm font-semibold text-cream">Continue</button>
          <button type="button" onClick={onExit} className="min-h-12 rounded-full bg-card px-5 text-sm font-semibold">Return to landing page</button>
          <button type="button" onClick={() => { localStorage.removeItem('ascended-product-demo'); setState(initialState); setTab('Today'); setStep(0); setSettingsOpen(false) }} className="min-h-12 rounded-full px-5 text-sm font-semibold text-accent underline underline-offset-4">Reset my progress</button>
        </div>
      </section>
    </div>}
  </div>
}

function ChoiceGroup({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return <fieldset className="mt-5"><legend className="text-sm font-semibold">{label}</legend><div className="mt-2 flex flex-wrap gap-2">{options.map(option => <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,transform] duration-300 ease-fluid motion-safe:active:scale-95 ${value === option ? 'bg-espresso text-cream' : 'bg-card hover:bg-[#e8dfd0]'}`}>{option}</button>)}</div></fieldset>
}

function ProductSection({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return <section className="motion-safe:animate-arrive"><p className="text-sm font-semibold text-accent">{eyebrow}</p><h1 className="mt-2 max-w-3xl text-balance text-[clamp(2.6rem,6vw,5.2rem)] leading-[1.03] font-medium tracking-[-0.05em]">{title}</h1><div className="mt-8">{children}</div></section>
}
