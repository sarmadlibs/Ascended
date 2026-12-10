import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import TraineeCharacter, { stageNames } from '../TraineeCharacter'
import { primaryCoaches } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, CountUp, Icon, withViewTransition } from './ui'

type Readiness = 'Good' | 'Tired' | 'Short on time'
type Phase = 'setup' | 'active' | 'rest' | 'complete'

const ringRadius = 106
const ringLength = 2 * Math.PI * ringRadius
const confetti = Array.from({ length: 18 }, (_, index) => {
  const angle = index / 18 * Math.PI * 2
  const distance = 120 + index % 3 * 48
  return {
    color: ['#453421', '#fffaf0', '#754b3d', '#c4775a'][index % 4],
    style: { '--x': `${Math.cos(angle) * distance}px`, '--y': `${Math.sin(angle) * distance - 30}px`, '--r': `${(index % 2 ? 1 : -1) * (160 + index * 18)}deg`, animationDelay: `${index % 5 * 45}ms` } as CSSProperties,
  }
})

const exerciseImages: Record<string, string> = {
  'goblet-squat': '/images/coaches/leo-squat.webp',
  'one-arm-row': '/images/coaches/maya-curls.webp',
  'romanian-deadlift': '/images/coaches/marcus-deadlift.webp',
  'floor-press': '/images/coaches/frank-press.webp',
}

export default function WorkoutExperience() {
  const { profile, program, completeWorkout } = useAppState()
  const navigate = useNavigate()
  const [readiness, setReadiness] = useState<Readiness>('Good')
  const [phase, setPhase] = useState<Phase>('setup')
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [setNumber, setSetNumber] = useState(1)
  const [rest, setRest] = useState(45)
  const [restTotal, setRestTotal] = useState(45)
  const [elapsed, setElapsed] = useState(0)
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const startStage = useRef(profile.trainee.stage)
  const leveledUp = phase === 'complete' && profile.trainee.stage > startStage.current
  const transitioning = useRef(false)
  const transition = (update: () => void) => {
    if (transitioning.current) return
    transitioning.current = true
    withViewTransition(update).finally(() => { transitioning.current = false })
  }
  const changePhase = (next: Phase) => transition(() => setPhase(next))
  const exercises = useMemo(() => readiness === 'Short on time' ? program.nextWorkout.exercises.slice(0, 2) : program.nextWorkout.exercises, [program, readiness])
  const current = exercises[exerciseIndex] ?? exercises[0]
  const totalSets = exercises.reduce((sum, exercise) => sum + exercise.sets, 0)
  const finishedSets = exercises.slice(0, exerciseIndex).reduce((sum, exercise) => sum + exercise.sets, 0) + setNumber - 1
  const progress = finishedSets / totalSets * 100

  useEffect(() => {
    if (phase !== 'active') return
    const timer = window.setInterval(() => setElapsed(value => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'rest') return
    if (rest <= 0) {
      changePhase('active')
      return
    }
    const timer = window.setTimeout(() => setRest(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [phase, rest])

  function startRest(seconds: number) {
    setRest(seconds)
    setRestTotal(seconds)
    setPhase('rest')
  }

  function completeSet() {
    transition(() => {
      if (setNumber < current.sets) {
        setSetNumber(value => value + 1)
        startRest(readiness === 'Tired' ? 60 : 45)
        return
      }
      if (exerciseIndex < exercises.length - 1) {
        setExerciseIndex(value => value + 1)
        setSetNumber(1)
        startRest(45)
        return
      }
      completeWorkout(readiness)
      setPhase('complete')
    })
  }

  if (phase === 'setup') return <div className="mx-auto max-w-6xl">
    <div className="grid gap-6 lg:grid-cols-[1.08fr_.92fr]">
      <section><p className="text-xs font-extrabold uppercase tracking-[.14em] text-accent">Before you begin</p><h1 className="mt-3 text-balance text-[clamp(3rem,8vw,6.4rem)] leading-[.9] font-medium tracking-[-.065em]">How are you arriving today?</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-accent">Be honest. Ascended will change the session, not judge the answer.</p><div className="mt-8 grid gap-3">{([
        ['Good', 'Keep the planned volume', 'Full session · 35 min'],
        ['Tired', 'More rest and gentler pacing', 'Same movements · less pressure'],
        ['Short on time', 'Keep only the highest-value work', '2 movements · about 15 min'],
      ] as const).map(([value,label,detail]) => <button type="button" key={value} onClick={() => setReadiness(value)} className={`flex min-h-[78px] items-center gap-4 rounded-2xl border p-4 text-left transition ${readiness === value ? 'border-espresso bg-espresso text-cream' : 'border-espresso/8 bg-cream hover:-translate-y-0.5'}`}><span className={`grid size-10 place-items-center rounded-full ${readiness === value ? 'bg-amber text-espresso' : 'bg-card'}`}>{readiness === value && <Icon name="check" size={17}/>}</span><span className="flex-1"><strong className="block">{value}</strong><small className={readiness === value ? 'text-cream/55' : 'text-accent'}>{label}</small></span><span className="hidden text-xs font-bold sm:block">{detail}</span></button>)}</div><button type="button" onClick={() => changePhase('active')} className="mt-7 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-amber px-7 text-sm font-bold text-espresso">Begin my session <Icon name="arrow" size={17}/></button></section>
      <aside className="overflow-hidden rounded-[30px] bg-espresso text-cream"><CharacterImage src={coach.actionImage} alt={`${coach.name}, your coach`} className="aspect-[1.18] [view-transition-name:coach-hero]" /><div className="p-6"><p className="text-xs font-bold text-amber">{coach.name} · {profile.coach.tone}</p><p className="mt-2 text-xl font-medium">“{readiness === 'Good' ? 'Great. We’ll build on your last session.' : readiness === 'Tired' ? 'We’ll slow the pace. Showing up still moves you forward.' : 'Fifteen focused minutes. The useful work stays.'}”</p><div className="mt-5 flex gap-2 text-xs font-bold text-cream/55"><span>{exercises.length} exercises</span><span>·</span><span>{totalSets} total sets</span></div></div></aside>
    </div>
  </div>

  if (phase === 'complete') return <div className="mx-auto grid min-h-[calc(100dvh-180px)] max-w-5xl place-items-center"><section className="relative w-full overflow-hidden rounded-[32px] bg-amber p-6 text-center sm:p-12"><div className="pointer-events-none absolute -top-20 left-1/2 size-72 -translate-x-1/2 rounded-full bg-cream/55 blur-3xl" /><div className="relative mx-auto size-20">{confetti.map((piece, index) => <span key={index} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2.5 rounded-[3px] opacity-0 motion-safe:animate-confetti" style={{ ...piece.style, backgroundColor: piece.color }} />)}<div className="relative grid size-20 place-items-center rounded-full bg-espresso text-cream shadow-xl motion-safe:animate-badge-in [&_path]:[stroke-dasharray:24] motion-safe:[&_path]:animate-check-draw"><Icon name="check" size={36}/></div></div><p className="relative mt-7 text-xs font-extrabold uppercase tracking-[.16em]">Session complete · +40 XP</p><h1 className="relative mx-auto mt-4 max-w-3xl text-balance text-[clamp(3rem,8vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">You kept the promise you made today.</h1><div className="relative mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-2"><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl"><CountUp value={Math.max(1, Math.floor(elapsed / 60))} /></strong><span className="text-xs font-bold text-accent">active min</span></div><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl"><CountUp value={totalSets} /></strong><span className="text-xs font-bold text-accent">sets</span></div><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl">+<CountUp value={40} /></strong><span className="text-xs font-bold text-accent">trainee XP</span></div></div>{leveledUp && <div className="relative mx-auto mt-6 flex max-w-md items-center gap-4 rounded-[26px] bg-espresso p-4 text-left text-cream motion-safe:animate-arrive"><div className="relative size-24 shrink-0"><div className="absolute -inset-2 rounded-full bg-amber/70 blur-xl motion-safe:animate-halo" /><TraineeCharacter name={profile.trainee.name} photo="" color={profile.trainee.appearance.color} stage={profile.trainee.stage} characterStyle={profile.trainee.appearance.characterStyle} className="size-24 motion-safe:animate-stage-up" /></div><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-amber">New stage unlocked</p><p className="mt-1 text-xl font-medium">{profile.trainee.name} reached {stageNames[profile.trainee.stage]}.</p></div></div>}<div className="relative mt-8 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => navigate('/app/progress?completed=1', { viewTransition: true })} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-espresso px-6 text-sm font-bold text-cream">See my progress <Icon name="arrow" size={17}/></button><button type="button" onClick={() => navigate('/app/today', { viewTransition: true })} className="min-h-12 rounded-full bg-cream/75 px-6 text-sm font-bold">Back to today</button></div></section></div>

  if (phase === 'rest') return <div className="mx-auto grid min-h-[calc(100dvh-180px)] max-w-4xl place-items-center"><section className="w-full rounded-[32px] bg-espresso p-6 text-center text-cream sm:p-12"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-amber">{exerciseIndex === exercises.length - 1 && setNumber === current.sets ? 'Last push' : 'Recover with purpose'}</p><div className="relative mx-auto mt-7 grid size-56 place-items-center"><svg aria-hidden="true" viewBox="0 0 224 224" className="absolute inset-0 size-full -rotate-90"><circle cx="112" cy="112" r={ringRadius} fill="none" stroke="currentColor" strokeWidth="12" className="text-cream/8" /><circle cx="112" cy="112" r={ringRadius} fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeDasharray={ringLength} strokeDashoffset={ringLength * (1 - rest / restTotal)} className="text-amber transition-[stroke-dashoffset] duration-1000 ease-linear" /></svg><div><strong key={rest} className="block text-7xl font-medium tracking-[-.06em] tabular-nums motion-safe:animate-tick">{rest}</strong><span className="text-xs font-bold text-cream/50">seconds</span></div></div><h1 className="mt-7 text-3xl font-medium">{setNumber === 1 ? `Next: ${current.name}` : `${current.name} · set ${setNumber}`}</h1><p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cream/60">Breathe slowly. Shake out the tension. Your next set should look like the first.</p><button type="button" onClick={() => changePhase('active')} className="mt-7 min-h-12 rounded-full bg-amber px-6 text-sm font-bold text-espresso">Skip rest</button></section></div>

  return <div className="mx-auto max-w-6xl">
    <div className="flex items-center gap-4"><button type="button" onClick={() => changePhase('setup')} className="min-h-11 rounded-full bg-cream px-4 text-xs font-bold">End session</button><div className="h-2 flex-1 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-amber transition-[width] duration-500" style={{ width: `${progress}%` }} /></div><span className="text-xs font-bold text-accent">{finishedSets}/{totalSets} sets</span></div>
    <section className="mt-5 grid overflow-hidden rounded-[32px] bg-espresso text-cream lg:grid-cols-[1fr_1fr]"><div className="relative min-h-[360px]"><CharacterImage src={exerciseImages[current.id] ?? coach.actionImage} alt={`Coach demonstrating ${current.name}`} className="absolute inset-0 size-full" /><span className="absolute top-4 left-4 rounded-full bg-[#25180f]/80 px-3 py-2 text-xs font-bold backdrop-blur">Exercise {exerciseIndex + 1} of {exercises.length}</span></div><div className="flex flex-col p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[.14em] text-amber">{current.sets} sets · {current.reps} reps</p><h1 className="mt-3 text-[clamp(3rem,7vw,5.8rem)] leading-[.9] font-medium tracking-[-.065em]">{current.name}.</h1><div className="mt-6 rounded-2xl bg-cream/8 p-5"><p className="text-xs font-bold text-amber">{coach.name}’s cue</p><p className="mt-2 text-lg leading-relaxed">{current.coachCue}</p></div><div className="mt-6 mb-8 flex gap-3">{Array.from({ length: current.sets }, (_, index) => <span key={index} className={`grid size-11 place-items-center rounded-full text-sm font-bold transition-colors ${index < setNumber - 1 ? 'bg-amber text-espresso motion-safe:animate-pop [&_path]:[stroke-dasharray:24] motion-safe:[&_path]:animate-check-draw' : index === setNumber - 1 ? 'border-2 border-amber' : 'bg-cream/8 text-cream/35'}`}>{index < setNumber - 1 ? <Icon name="check" size={16}/> : index + 1}</span>)}</div><button type="button" onClick={completeSet} className="mt-auto inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-amber px-6 text-sm font-bold text-espresso transition-transform duration-150 active:scale-[.97]">Complete set {setNumber} <Icon name="check" size={17}/></button></div></section>
  </div>
}
