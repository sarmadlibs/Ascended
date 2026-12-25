import { useState } from 'react'
import { Link } from 'react-router'
import { useAppState } from './AppState'
import { Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'

export default function ProgressExperience() {
  const { logs, profile, program } = useAppState()
  const [range, setRange] = useState<'6 weeks' | '3 months' | 'All time'>('6 weeks')
  const today = new Date()
  const recent = range === '6 weeks' ? 42 : 90
  const cutoff = range === 'All time' ? 0 : new Date(today.getFullYear(), today.getMonth(), today.getDate() - recent + 1).getTime()
  const inRange = (value: string) => { const time = new Date(value).getTime(); return time >= cutoff && time <= today.getTime() }
  const workouts = logs.workouts.filter(item => inRange(item.completedAt)).sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  const checkIns = logs.checkIns.filter(item => inRange(item.createdAt))
  const minutes = workouts.reduce((sum, item) => sum + item.duration, 0)
  const milestones = logs.milestones.filter(item => inRange(item.achievedAt))
  const oldest = workouts.at(-1)
  const daySpan = range === 'All time' ? oldest ? Math.max(42, Math.ceil((today.getTime() - new Date(oldest.completedAt).getTime()) / 86_400_000) + 1) : 42 : recent
  const period = Math.ceil(daySpan / 6)
  const buckets = Array.from({ length: 6 }, (_, i) => {
    const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i) * period + 1)
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + period)
    return { label: startDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), count: workouts.filter(item => { const time = new Date(item.completedAt); return time >= startDate && time < endDate }).length }
  })
  const peak = Math.max(1, ...buckets.map(item => item.count))
  const chapter = program.chapters.find(item => item.status === 'current')
  return <><PageHeading label="Progress" heading="See what you’ve put in." description="Your completed workouts, minutes, and check-ins are recorded here. A missed day doesn’t reset them." />
    <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Progress date range">{(['6 weeks', '3 months', 'All time'] as const).map(item => <button key={item} type="button" aria-pressed={range === item} onClick={() => setRange(item)} className={range === item ? darkButton : secondaryButton}>{item}</button>)}</div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={`Totals for ${range}`}><Metric value={workouts.length} label="Workouts" /><Metric value={minutes} label="Minutes" /><Metric value={checkIns.length} label="Check-ins" /><Metric value={milestones.length} label="Milestones" /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><section className={card}><p className={eyebrow}>Workout rhythm</p><h2 className="mt-2 text-2xl font-medium">{range} at a glance</h2>{buckets.some(item => item.count > 0) ? <><p className="mt-2 text-sm text-accent">Workouts per {period}-day period, starting on the dates shown.</p><ol className="mt-5 grid gap-2">{buckets.map((item, index) => <li key={index} className="flex items-center gap-3 text-sm"><span className="w-20 shrink-0">{item.label}</span><div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full bg-card"><div className="h-full rounded-full bg-amber" style={{ width: `${item.count / peak * 100}%` }} /></div><strong className="min-w-8 text-right" aria-label={`${item.count} workouts`}>{item.count}</strong></li>)}</ol></> : <p className="mt-3 text-sm text-accent">No workouts in this date range. Your next one will show up here.</p>}</section>
      <section className={card}><p className={eyebrow}>Your next step</p><h2 className="mt-2 text-2xl font-medium">{chapter?.title ?? 'Keep it simple'}</h2><p className="mt-3 text-sm leading-relaxed text-accent">{chapter?.theme ?? 'Try a workout or build a short guide when you’re ready.'}</p><p className="mt-3 text-sm font-bold">{profile.trainee.xp} lifetime trainee experience points</p><Link to="/app/trainee" className={`${secondaryButton} mt-4`}>See my trainee <Icon name="arrow" size={16} /></Link></section></div>
    <section className={`${card} mt-5`}><p className={eyebrow}>Training log · {range}</p><h2 className="mt-2 text-2xl font-medium">Completed workouts</h2>{workouts.length ? <ul className="mt-3 divide-y divide-espresso/10">{workouts.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-4"><div><p className="font-bold">{item.title}</p><p className="text-sm text-accent">{new Date(item.completedAt).toLocaleDateString()} · {item.duration} min</p></div><span className="rounded-full bg-card px-3 py-2 text-sm font-bold">+{item.pointsEarned} loyalty points</span></li>)}</ul> : <><p className="mt-3 text-sm text-accent">No workouts in this date range.</p><Link to="/app/workout" className={`${darkButton} mt-4`}>Open my next workout</Link></>}</section>
    <section className={`${card} mt-5`}><p className={eyebrow}>Milestones · {range}</p>{milestones.length ? <ul className="mt-3 grid gap-2">{milestones.map(item => <li key={item.id} className="rounded-xl bg-card p-4"><strong>{item.title}</strong><p className="mt-1 text-sm text-accent">{item.detail}</p></li>)}</ul> : <p className="mt-3 text-sm text-accent">No milestones in this date range. See the rewards hub for what you’re working toward.</p>}<Link to="/app/rewards" className={`${secondaryButton} mt-4`}>See milestones and rewards</Link></section>
  </>
}

function Metric({ value, label }: { value: string | number; label: string }) {
  return <div className={`${card} text-center`}><strong className="block text-4xl font-medium tracking-[-.05em]">{value}</strong><span className="mt-1 block text-sm font-bold text-accent">{label}</span></div>
}
