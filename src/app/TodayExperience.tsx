import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { primaryCoaches, specialists } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'

type Energy = 'Low' | 'Steady' | 'High'
type Soreness = 'Fresh' | 'Some soreness' | 'Very sore'

export default function TodayExperience() {
  const { addCheckIn, logs, profile, program } = useAppState()
  const [checkInOpen, setCheckInOpen] = useState(false)
  const today = new Date()
  const latestCheckIn = logs.checkIns.find(item => new Date(item.createdAt).toDateString() === today.toDateString())
  const [energy, setEnergy] = useState<Energy>(latestCheckIn?.energy ?? 'Steady')
  const [soreness, setSoreness] = useState<Soreness>(latestCheckIn?.soreness ?? 'Fresh')
  const [minutes, setMinutes] = useState(latestCheckIn?.availableMinutes ?? profile.preferences.workoutMinutes)
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const recommendation = useMemo(() => {
    const time = latestCheckIn?.availableMinutes ?? program.nextWorkout.duration
    if (time <= 15 || time < program.nextWorkout.duration) return { duration: Math.min(15, time), pace: 'short', copy: 'Keep the first two moves and leave the rest for another day.' }
    if (latestCheckIn?.energy === 'Low' || latestCheckIn?.soreness === 'Very sore') return { duration: program.nextWorkout.duration, pace: 'easy', copy: 'Take longer breaks and use a weight you can move comfortably.' }
    return { duration: program.nextWorkout.duration, pace: '', copy: 'Follow your plan one move at a time. Your coach gives you a simple cue for each one.' }
  }, [latestCheckIn, program.nextWorkout.duration])
  function saveCheckIn() {
    addCheckIn({ energy, soreness, availableMinutes: minutes })
    setCheckInOpen(false)
  }
  const currentChapter = program.chapters.find(item => item.status === 'current') ?? program.chapters[0]
  const workoutLink = recommendation.pace ? `/app/workout?pace=${recommendation.pace}` : '/app/workout'
  const nextWorkout = program.nextWorkout
  const showWorkout = nextWorkout.exercises.length > 0
  const tracks = [
    ['Food by Marco', 'Make the next meal easier', 'Pick a meal and make a prep checklist.', '/app/coach?topic=food', 'book'],
    ['Science by Iris', 'Know why it works', 'Understand the basics, from sets to supplements.', '/app/coach?topic=science', 'spark'],
    ['Mobility & recovery', 'Move a little more freely', 'Try gentle movement, stretching, or yoga.', '/app/guides?focus=Mobility', 'play'],
    ['Mental reset', 'Take a two-minute pause', 'A short, non-clinical reset for a busy day.', '/app/guides?focus=Mental%20reset&pick=pause', 'home'],
  ] as const

  return <><PageHeading label={today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} heading={`Your day${profile.name.trim() ? `, ${profile.name.trim()}` : ''}.`} description="One next step, and a little room for everything else." action={<Link className={secondaryButton} to="/app/rewards"><Icon name="spark" size={17} />{logs.summary.points} loyalty points</Link>} />
    <section className="grid overflow-hidden rounded-[24px] border border-espresso/10 bg-cream lg:grid-cols-[1.1fr_.9fr]">
      <div className="p-5 sm:p-8"><p className={eyebrow}>Up next {showWorkout && `· about ${recommendation.duration} min`}</p><h2 className="mt-2 text-3xl font-medium tracking-[-.04em]">{showWorkout ? nextWorkout.title : 'No workout scheduled'}</h2><p className="mt-3 max-w-lg leading-relaxed text-accent">{showWorkout ? recommendation.copy : 'Try a short guide today, or check your plan.'}</p>
      {showWorkout && <ol className="mt-4 grid gap-1">{nextWorkout.exercises.slice(0, recommendation.pace === 'short' ? 2 : 3).map((exercise, index) => <li className="flex gap-3 rounded-xl bg-card px-3 py-2.5 text-sm font-semibold" key={exercise.id}><span className="text-accent">{index + 1}.</span>{exercise.name}</li>)}</ol>}
      <div className="mt-5 flex flex-wrap gap-2">{showWorkout ? <Link to={workoutLink} className={darkButton}>Open workout <Icon name="arrow" size={17} /></Link> : <Link to="/app/guides" className={darkButton}>Build a short guide</Link>}<button type="button" aria-expanded={checkInOpen} aria-controls="daily-checkin" onClick={() => setCheckInOpen(value => !value)} className={secondaryButton}>{latestCheckIn ? 'Edit check-in' : 'Check in first'}</button></div>
      {latestCheckIn && <p role="status" className="mt-3 text-sm text-accent">Today’s check-in: {latestCheckIn.energy.toLowerCase()} energy, {latestCheckIn.availableMinutes} minutes.</p>}</div>
      <div className="relative hidden min-h-72 lg:block"><CharacterImage src={coach.actionImage} alt={`${coach.name}, your coach`} className="absolute inset-0 size-full" /><Link to="/app/coach" className={`${secondaryButton} absolute right-4 bottom-4`}>Ask {coach.name} <Icon name="arrow" size={16} /></Link></div>
    </section>
    {checkInOpen && <section id="daily-checkin" className={`${card} mt-4 motion-safe:animate-arrive`}><h2 className="text-2xl font-medium">How do you feel today?</h2><p className="mt-2 text-sm text-accent">We’ll suggest a pace. You can change it before you start.</p><div className="mt-5 grid gap-4 lg:grid-cols-3"><PulseChoice label="Energy" value={energy} options={['Low','Steady','High']} onChange={value => setEnergy(value as Energy)} /><PulseChoice label="How your body feels" value={soreness} options={['Fresh','Some soreness','Very sore']} onChange={value => setSoreness(value as Soreness)} /><PulseChoice label="Time you have" value={`${minutes} min`} options={['15 min','25 min','35 min']} onChange={value => setMinutes(Number(value.split(' ')[0]))} /></div><button type="button" onClick={saveCheckIn} className={`${darkButton} mt-5`}>Use this check-in <Icon name="check" size={17} /></button></section>}
    <section className="mt-7"><p className={eyebrow}>Beyond the workout</p><h2 className="mt-1 text-2xl font-medium">What else would help today?</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{tracks.map(([label, headline, copy, to, icon]) => <Link to={to} key={label} className={`${card} group flex min-h-44 flex-col hover:border-accent`}><span className="flex items-center gap-2 text-sm font-bold text-accent"><Icon name={icon} size={18}/>{label}</span><h3 className="mt-3 text-lg font-bold">{headline}</h3><p className="mt-1 grow text-sm text-accent">{copy}</p><span className="mt-3"><Icon name="arrow" size={17}/></span></Link>)}</div></section>
    <div className="mt-5 grid gap-4 sm:grid-cols-2"><section className={card}><p className={eyebrow}>This week</p><h2 className="mt-2 text-xl font-medium">{currentChapter?.title ?? 'Make time for what you can'}</h2><p className="mt-2 text-sm text-accent">{program.schedule.length ? `${program.schedule.length} sessions in your weekly plan.` : 'There are no scheduled sessions in your plan.'}</p><Link to="/app/plan" className={`${secondaryButton} mt-4`}>See my week</Link></section><section className={card}><p className={eyebrow}>Your trainee</p><h2 className="mt-2 text-xl font-medium">{profile.trainee.name} · Stage {profile.trainee.stage + 1}</h2><p className="mt-2 text-sm text-accent">{profile.trainee.xp} experience points earned. Missed days don’t take points away.</p><Link to="/app/trainee" className={`${secondaryButton} mt-4`}>Meet my trainee</Link></section></div>
  </>
}

function PulseChoice({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <fieldset><legend className="text-sm font-bold">{label}</legend><div className="mt-3 flex flex-wrap gap-2">{options.map(option => <button type="button" key={option} aria-pressed={value === option} onClick={() => onChange(option)} className={value === option ? darkButton : secondaryButton}>{option}</button>)}</div></fieldset>
}
