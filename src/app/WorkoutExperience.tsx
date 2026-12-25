import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker, useSearchParams } from 'react-router'
import { primaryCoaches } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon, PageHeading, card, darkButton, secondaryButton } from './ui'
import { coachingVoices } from './CoachPicker'

type Readiness = 'Good' | 'Tired' | 'Short on time'
type Phase = 'setup' | 'active' | 'rest' | 'complete'

const introductions = {
  Good: { Supportive: 'Start with a weight that feels manageable. You don’t have to prove anything today.', Technical: 'Start light so you can practice each movement before adding more weight.', Direct: 'Follow the full plan. Start light and move with control.' },
  Tired: { Supportive: 'Take your time today. The same moves are here, with more room to rest.', Technical: 'We’re keeping the movements and adding rest between sets so you can reset before the next round.', Direct: 'Same moves. Longer breaks. Use a weight you can control.' },
  'Short on time': { Supportive: 'A short session still counts. We’ll keep it to the first two moves.', Technical: 'We’re limiting the session to two moves and up to two sets each, without cutting your breaks.', Direct: 'Do the first two moves. Stop after two sets each.' },
} as const

const exerciseImages: Record<string, string> = {
  'goblet-squat': '/images/coaches/leo-squat.webp',
  'romanian-deadlift': '/images/coaches/marcus-deadlift.webp',
}

export default function WorkoutExperience() {
  const { profile, program, completeWorkout, authStatus, saveStatus } = useAppState()
  const [search] = useSearchParams()
  const pace = search.get('pace')
  const [readiness, setReadiness] = useState<Readiness>(pace === 'short' ? 'Short on time' : pace === 'easy' ? 'Tired' : 'Good')
  const [phase, setPhase] = useState<Phase>('setup')
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [setNumber, setSetNumber] = useState(1)
  const [rest, setRest] = useState(45)
  const [restEnd, setRestEnd] = useState(0)
  const [restPaused, setRestPaused] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [duration, setDuration] = useState(0)
  const startedAt = useRef(0)
  const recorded = useRef(false)
  const phaseHeading = useRef<HTMLHeadingElement>(null)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => (phase === 'active' || phase === 'rest') && currentLocation.pathname !== nextLocation.pathname)
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const exercises = useMemo(() => readiness === 'Short on time' ? program.nextWorkout.exercises.slice(0, 2).map(move => ({ ...move, sets: Math.min(move.sets, 2) })) : program.nextWorkout.exercises, [program, readiness])
  const current = exercises[exerciseIndex] ?? exercises[0]
  const totalSets = exercises.reduce((sum, exercise) => sum + exercise.sets, 0)
  const finishedSets = exercises.slice(0, exerciseIndex).reduce((sum, exercise) => sum + exercise.sets, 0) + setNumber - 1
  const progress = totalSets ? finishedSets / totalSets * 100 : 0
  const restLength = readiness === 'Tired' ? 60 : 45

  useEffect(() => {
    if (phase !== 'setup') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      phaseHeading.current?.focus({ preventScroll: true })
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'rest' || restPaused || confirmEnd || blocker.state === 'blocked') return
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000))
      setRest(left)
      if (!left) setPhase('active')
    }, 200)
    return () => window.clearInterval(timer)
  }, [phase, restEnd, restPaused, confirmEnd, blocker.state])

  function startRest() {
    setRest(restLength)
    setRestEnd(Date.now() + restLength * 1000)
    setRestPaused(false)
    setPhase('rest')
  }
  function start() {
    recorded.current = false
    startedAt.current = Date.now()
    setExerciseIndex(0)
    setSetNumber(1)
    setConfirmEnd(false)
    setPhase('active')
  }

  function completeSet() {
    if (!current || recorded.current) return
    if (setNumber < current.sets) {
      setSetNumber(value => value + 1)
      startRest()
      return
    }
    if (exerciseIndex < exercises.length - 1) {
      setExerciseIndex(value => value + 1)
      setSetNumber(1)
      startRest()
      return
    }
    recorded.current = true
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000))
    setDuration(minutes)
    completeWorkout(readiness, minutes)
    setPhase('complete')
  }

  if (!current) return <><PageHeading label="Workout" heading="There’s no workout ready yet." description="Build a short routine while you wait, or check your weekly plan." /><Link to="/app/guides" className={darkButton}>Open Guide Builder</Link> <Link to="/app/plan" className={secondaryButton}>See my plan</Link></>
  if (blocker.state === 'blocked' || confirmEnd) return <section className={card} aria-labelledby="leave-workout"><h1 id="leave-workout" className="text-3xl font-medium">Leave this workout?</h1><p className="mt-3 text-accent">This unfinished workout won’t be added to your log. Your earlier workouts are safe.</p><div className="mt-5 flex flex-wrap gap-2"><button autoFocus type="button" className={darkButton} onClick={() => { if (blocker.state === 'blocked') blocker.reset(); setConfirmEnd(false); if (phase === 'rest') setRestEnd(Date.now() + rest * 1000) }}>Keep going</button><button type="button" className={secondaryButton} onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); else { setConfirmEnd(false); setPhase('setup') } }}>Leave workout</button></div></section>
  if (phase === 'setup') return <div className="mx-auto max-w-6xl">
    <div className="grid gap-6 lg:grid-cols-[1.08fr_.92fr]">
      <section><PageHeading label="Before you begin" heading="How much do you have in you today?" description={`Up next: ${program.nextWorkout.title}. Pick the pace that fits.`} /><div className="grid gap-3">{([
        ['Good', `Follow the full plan · about ${program.nextWorkout.duration} min`],
        ['Tired', 'Keep the same moves, with longer breaks'],
        ['Short on time', 'Do up to two moves, twice each'],
      ] as const).map(([value,label]) => <button type="button" key={value} aria-pressed={readiness === value} onClick={() => setReadiness(value)} className={`flex min-h-[72px] items-center gap-4 rounded-2xl border p-4 text-left ${readiness === value ? 'border-espresso bg-espresso text-cream' : 'border-espresso/12 bg-cream hover:border-accent'}`}><span className={`grid size-10 shrink-0 place-items-center rounded-full ${readiness === value ? 'bg-amber text-espresso' : 'bg-card'}`}>{readiness === value && <Icon name="check" size={17}/>}</span><span><strong className="block">{value}</strong><span className="text-sm">{label}</span></span></button>)}</div><button type="button" onClick={start} className={`${darkButton} mt-6`}>Begin workout <Icon name="arrow" size={17}/></button><p className="mt-3 text-sm text-accent">One rep means doing a move once. A set is a group of reps before a break.</p></section>
      <aside className="overflow-hidden rounded-[30px] bg-espresso text-cream"><CharacterImage src={coach.actionImage} alt={`${coach.name}, your coach`} className="aspect-[1.18]" /><div className="p-6"><p className="text-sm font-bold text-amber">{coach.name} · {coachingVoices[profile.coach.tone].label}</p><p className="mt-2 text-xl font-medium">“{introductions[readiness][profile.coach.tone]}”</p><div className="mt-5 flex gap-2 text-sm font-bold"><span>{exercises.length} exercises</span><span>·</span><span>{totalSets} total sets</span></div></div></aside>
    </div>
  </div>

  if (phase === 'complete') return <section className={`${card} mx-auto max-w-3xl text-center`}><div className="mx-auto grid size-16 place-items-center rounded-full bg-amber"><Icon name="check" size={30}/></div><h1 ref={phaseHeading} tabIndex={-1} className="mt-5 text-4xl font-medium tracking-[-.05em]">Workout complete.</h1><p role="status" className="mt-3 text-accent">{authStatus === 'guest' ? 'Added to this preview session.' : saveStatus === 'saved' ? 'Saved to your training log.' : saveStatus === 'error' ? 'Your workout is still here. Use the retry button to save it.' : 'Saving your workout…'}</p><div className="mt-6 grid gap-2 sm:grid-cols-3">{[[duration, 'minutes'], [totalSets, 'sets finished'], [authStatus === 'authenticated' ? '+80' : '+40', 'loyalty points']].map(([value, label]) => <div key={label} className="rounded-2xl bg-card p-4"><strong className="block text-3xl">{value}</strong><span className="text-sm text-accent">{label}</span></div>)}</div><div className="mt-6 flex flex-wrap justify-center gap-2"><Link to="/app/progress" className={darkButton}>See my progress <Icon name="arrow" size={17}/></Link><Link to="/app/coach?topic=food&guide=after" className={secondaryButton}>What to eat afterward</Link><Link to="/app/today" className={secondaryButton}>Back to Today</Link></div></section>

  if (phase === 'rest') return <section className={`${card} mx-auto max-w-3xl text-center`}><h1 ref={phaseHeading} tabIndex={-1} className="text-4xl font-medium tracking-[-.05em]">Take a break.</h1><div role="timer" aria-label="Seconds remaining" className="mx-auto mt-6 grid size-40 place-items-center rounded-full border-8 border-amber bg-card text-6xl font-medium tabular-nums">{rest}</div><p className="mt-5 font-bold">Next: {current.name} · Set {setNumber}</p><p className="mt-2 text-sm text-accent">Breathe normally. Start again when you feel ready.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button type="button" className={darkButton} onClick={() => setPhase('active')}>Continue now</button><button type="button" className={secondaryButton} onClick={() => { if (restPaused) setRestEnd(Date.now() + rest * 1000); setRestPaused(value => !value) }}>{restPaused ? 'Resume timer' : 'Pause timer'}</button><button type="button" className={secondaryButton} onClick={() => setConfirmEnd(true)}>End workout</button></div></section>

  return <div className="mx-auto max-w-6xl">
    <div className="flex items-center gap-3"><button type="button" onClick={() => setConfirmEnd(true)} className={secondaryButton}>End workout</button><div role="progressbar" aria-label="Sets completed" aria-valuenow={finishedSets} aria-valuemax={totalSets} className="h-2 flex-1 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} /></div><span className="text-sm font-bold text-accent">{finishedSets}/{totalSets} sets</span></div>
    <section className="mt-5 grid overflow-hidden rounded-[24px] border border-espresso/10 bg-cream lg:grid-cols-2"><div className="relative min-h-44 sm:min-h-64"><CharacterImage src={exerciseImages[current.id] ?? coach.image} alt={exerciseImages[current.id] ? `${current.name} illustration` : coach.name} className="absolute inset-0 size-full" /></div><div className="flex flex-col p-5 sm:p-8"><p className="text-sm font-bold text-accent">Move {exerciseIndex + 1} of {exercises.length} · Set {setNumber} of {current.sets}</p><h1 ref={phaseHeading} tabIndex={-1} className="mt-2 text-[clamp(2.2rem,6vw,4.2rem)] leading-none font-medium tracking-[-.05em]">{current.name}</h1><p className="mt-3 text-sm font-bold">Repeat {current.reps} {current.reps.includes('side') ? '' : 'times'}</p><div className="my-5 rounded-2xl bg-card p-4"><p className="text-sm font-bold text-accent">What to do</p><p className="mt-2 leading-relaxed">{current.coachCue}</p></div><button type="button" onClick={completeSet} className={`${darkButton} mt-auto w-full`}>Complete set {setNumber} <Icon name="check" size={17}/></button></div></section>
  </div>
}
