import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { primaryCoaches } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon } from './ui'

type Readiness = 'Good' | 'Tired' | 'Short on time'
type Phase = 'setup' | 'active' | 'rest' | 'complete'

const exerciseImages: Record<string, string> = {
  'goblet-squat': '/images/coaches/leo-squat.webp',
  'one-arm-row': '/images/coaches/maya-curls.webp',
  'romanian-deadlift': '/images/coaches/marcus-deadlift.webp',
  'floor-press': '/images/coaches/frank-press.webp',
}

const exerciseSteps: Record<string, string[]> = {
  'goblet-squat': ['Hold one dumbbell upright against your chest.', 'Stand with your feet a little wider than your hips.', 'Sit down between your hips as low as feels steady.', 'Drive through your whole foot to stand tall.'],
  'one-arm-row': ['Hinge forward with one hand on your thigh or a sturdy chair, the dumbbell in your other hand.', 'Keep your back flat and let that arm hang straight down.', 'Pull your elbow toward your back pocket.', 'Lower slowly until your arm is straight again.'],
  'romanian-deadlift': ['Stand tall with the dumbbells in front of your thighs.', 'Soften your knees and push your hips back.', 'Slide the dumbbells down your legs until your hamstrings stretch.', 'Squeeze your glutes and stand back up.'],
  'floor-press': ['Lie on your back, knees bent, a dumbbell in each hand.', 'Rest your upper arms on the floor with the dumbbells above your elbows.', 'Press both dumbbells straight up over your chest.', 'Lower until your arms meet the floor softly, then press again.'],
}

export default function WorkoutExperience() {
  const { profile, program, completeWorkout } = useAppState()
  const navigate = useNavigate()
  const [readiness, setReadiness] = useState<Readiness>('Good')
  const [phase, setPhase] = useState<Phase>('setup')
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [setNumber, setSetNumber] = useState(1)
  const [rest, setRest] = useState(45)
  const [elapsed, setElapsed] = useState(0)
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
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
      setPhase('active')
      return
    }
    const timer = window.setTimeout(() => setRest(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [phase, rest])

  function completeSet() {
    if (setNumber < current.sets) {
      setSetNumber(value => value + 1)
      setRest(readiness === 'Tired' ? 60 : 45)
      setPhase('rest')
      return
    }
    if (exerciseIndex < exercises.length - 1) {
      setExerciseIndex(value => value + 1)
      setSetNumber(1)
      setRest(45)
      setPhase('rest')
      return
    }
    completeWorkout(readiness)
    setPhase('complete')
  }

  if (phase === 'setup') return <div className="mx-auto max-w-6xl">
    <div className="grid gap-6 lg:grid-cols-[1.08fr_.92fr]">
      <section><p className="text-xs font-extrabold uppercase tracking-[.14em] text-accent">Before you begin</p><h1 className="mt-3 text-balance text-[clamp(3rem,8vw,6.4rem)] leading-[.9] font-medium tracking-[-.065em]">How are you arriving today?</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-accent">Be honest. Ascended will change the session, not judge the answer.</p><div className="mt-8 grid gap-3">{([
        ['Good', 'Keep the planned volume', 'Full session · 35 min'],
        ['Tired', 'More rest and gentler pacing', 'Same movements · less pressure'],
        ['Short on time', 'Keep only the highest-value work', '2 movements · about 15 min'],
      ] as const).map(([value,label,detail]) => <button type="button" key={value} onClick={() => setReadiness(value)} className={`flex min-h-[78px] items-center gap-4 rounded-2xl border p-4 text-left transition ${readiness === value ? 'border-espresso bg-espresso text-cream' : 'border-espresso/8 bg-cream hover:-translate-y-0.5'}`}><span className={`grid size-10 place-items-center rounded-full ${readiness === value ? 'bg-amber text-espresso' : 'bg-card'}`}>{readiness === value && <Icon name="check" size={17}/>}</span><span className="flex-1"><strong className="block">{value}</strong><small className={readiness === value ? 'text-cream/55' : 'text-accent'}>{label}</small></span><span className="hidden text-xs font-bold sm:block">{detail}</span></button>)}</div><button type="button" onClick={() => setPhase('active')} className="mt-7 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-amber px-7 text-sm font-bold text-espresso">Begin my session <Icon name="arrow" size={17}/></button></section>
      <aside className="overflow-hidden rounded-[30px] bg-espresso text-cream"><CharacterImage src={coach.actionImage} alt={`${coach.name}, your coach`} className="aspect-[1.18]" /><div className="p-6"><p className="text-xs font-bold text-amber">{coach.name} · {profile.coach.tone}</p><p className="mt-2 text-xl font-medium">“{readiness === 'Good' ? 'Great. We’ll build on your last session.' : readiness === 'Tired' ? 'We’ll slow the pace. Showing up still moves you forward.' : 'Fifteen focused minutes. The useful work stays.'}”</p><div className="mt-5 flex gap-2 text-xs font-bold text-cream/55"><span>{exercises.length} exercises</span><span>·</span><span>{totalSets} total sets</span></div></div></aside>
    </div>
  </div>

  if (phase === 'complete') return <div className="mx-auto grid min-h-[calc(100dvh-180px)] max-w-5xl place-items-center"><section className="relative w-full overflow-hidden rounded-[32px] bg-amber p-6 text-center sm:p-12"><div className="pointer-events-none absolute -top-20 left-1/2 size-72 -translate-x-1/2 rounded-full bg-cream/55 blur-3xl" /><div className="relative mx-auto grid size-20 place-items-center rounded-full bg-espresso text-cream shadow-xl"><Icon name="check" size={36}/></div><p className="relative mt-7 text-xs font-extrabold uppercase tracking-[.16em]">Session complete · +40 XP</p><h1 className="relative mx-auto mt-4 max-w-3xl text-balance text-[clamp(3rem,8vw,6rem)] leading-[.92] font-medium tracking-[-.065em]">You kept the promise you made today.</h1><div className="relative mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-2"><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl">{Math.max(1, Math.floor(elapsed / 60))}</strong><span className="text-xs font-bold text-accent">active min</span></div><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl">{totalSets}</strong><span className="text-xs font-bold text-accent">sets</span></div><div className="rounded-2xl bg-cream/75 p-4"><strong className="block text-3xl">+40</strong><span className="text-xs font-bold text-accent">trainee XP</span></div></div><div className="relative mt-8 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => navigate('/app/progress?completed=1')} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-espresso px-6 text-sm font-bold text-cream">See my progress <Icon name="arrow" size={17}/></button><button type="button" onClick={() => navigate('/app/today')} className="min-h-12 rounded-full bg-cream/75 px-6 text-sm font-bold">Back to today</button></div></section></div>

  if (phase === 'rest') return <div className="mx-auto grid min-h-[calc(100dvh-180px)] max-w-4xl place-items-center"><section className="w-full rounded-[32px] bg-espresso p-6 text-center text-cream sm:p-12"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-amber">{exerciseIndex === exercises.length - 1 && setNumber === current.sets ? 'Last push' : 'Recover with purpose'}</p><div className="relative mx-auto mt-7 grid size-56 place-items-center rounded-full border-[12px] border-cream/8"><div className="absolute inset-[-12px] rounded-full border-[12px] border-transparent border-t-amber transition-transform duration-1000" style={{ transform: `rotate(${(1 - rest / (readiness === 'Tired' ? 60 : 45)) * 360}deg)` }} /><div><strong className="block text-7xl font-medium tracking-[-.06em]">{rest}</strong><span className="text-xs font-bold text-cream/50">seconds</span></div></div><h1 className="mt-7 text-3xl font-medium">{setNumber === 1 ? `Next: ${current.name}` : `${current.name} · set ${setNumber}`}</h1><p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cream/60">Breathe slowly. Shake out the tension. Your next set should look like the first.</p><button type="button" onClick={() => setPhase('active')} className="mt-7 min-h-12 rounded-full bg-amber px-6 text-sm font-bold text-espresso">Skip rest</button></section></div>

  return <div className="mx-auto max-w-6xl">
    <div className="flex items-center gap-4"><button type="button" onClick={() => setPhase('setup')} className="min-h-11 rounded-full bg-cream px-4 text-xs font-bold">End session</button><div className="h-2 flex-1 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-amber transition-[width] duration-500" style={{ width: `${progress}%` }} /></div><span className="text-xs font-bold text-accent">{finishedSets}/{totalSets} sets</span></div>
    <section className="mt-5 grid overflow-hidden rounded-[32px] bg-espresso text-cream lg:grid-cols-[1fr_1fr]"><div className="relative min-h-[360px]"><CharacterImage src={exerciseImages[current.id] ?? coach.actionImage} alt={`Coach demonstrating ${current.name}`} className="absolute inset-0 size-full" /><span className="absolute top-4 left-4 rounded-full bg-[#25180f]/80 px-3 py-2 text-xs font-bold backdrop-blur">Exercise {exerciseIndex + 1} of {exercises.length}</span><span className="absolute bottom-4 left-4 rounded-full bg-[#25180f]/80 px-3 py-2 text-xs font-bold backdrop-blur">Demo clip coming soon</span></div><div className="flex flex-col p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[.14em] text-amber">{current.sets} sets · {current.reps} reps</p><h1 className="mt-3 text-[clamp(3rem,7vw,5.8rem)] leading-[.9] font-medium tracking-[-.065em]">{current.name}.</h1><div className="mt-6 rounded-2xl bg-cream/8 p-5"><p className="text-xs font-bold text-amber">{coach.name}’s cue</p><p className="mt-2 text-lg leading-relaxed">{current.coachCue}</p></div>{exerciseSteps[current.id] && <ol className="mt-4 grid list-decimal gap-1.5 pl-5 text-sm leading-relaxed text-cream/75">{exerciseSteps[current.id].map(step => <li key={step}>{step}</li>)}</ol>}<div className="mt-6 mb-8 flex gap-3">{Array.from({ length: current.sets }, (_, index) => <span key={index} className={`grid size-11 place-items-center rounded-full text-sm font-bold ${index < setNumber - 1 ? 'bg-amber text-espresso' : index === setNumber - 1 ? 'border-2 border-amber' : 'bg-cream/8 text-cream/35'}`}>{index < setNumber - 1 ? <Icon name="check" size={16}/> : index + 1}</span>)}</div><button type="button" onClick={completeSet} className="mt-auto inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-amber px-6 text-sm font-bold text-espresso">Complete set {setNumber} <Icon name="check" size={17}/></button></div></section>
  </div>
}
