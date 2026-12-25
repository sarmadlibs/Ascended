import { useState } from 'react'
import { Link } from 'react-router'
import { primaryCoaches } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'

export default function PlanPage() {
  const { profile, program, logs } = useAppState()
  const [weekOffset, setWeekOffset] = useState(0)
  const coach = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + weekOffset * 7)
  const days = Array.from({ length: 7 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  const date = (value: Date) => value.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const sessions = days.flatMap(day => {
    const completed = logs.workouts.filter(log => new Date(log.completedAt).toDateString() === day.toDateString())
    if (completed.length) return completed.map(log => ({ day, id: log.id, title: log.title, duration: log.duration, status: 'complete' }))
    const planned = weekOffset === 0 ? program.schedule.find(item => item.day === day.getDay()) : undefined
    return planned && planned.status !== 'complete' ? [{ day, id: `plan-${day.getDay()}`, title: planned.title, duration: planned.duration, status: planned.status }] : []
  })
  return <><PageHeading label="Weekly plan" heading="A week with room to move." description="See what’s planned and what you’ve already done. A missed day doesn’t erase progress." action={<Link to="/app/guides" className={secondaryButton}>Build a short guide</Link>} />
    <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><section className={card}><div className="flex flex-wrap items-center justify-between gap-2"><div aria-live="polite"><p className={eyebrow}>{weekOffset === 0 ? 'This week' : weekOffset < 0 ? 'Training history' : 'Looking ahead'}</p><h2 className="mt-2 text-xl font-bold">{date(start)} – {date(days[6])}</h2></div><div className="flex items-center gap-2"><button type="button" onClick={() => setWeekOffset(value => value - 1)} className="grid size-11 place-items-center rounded-full border border-espresso/15 bg-cream" aria-label="Previous week">←</button><button type="button" onClick={() => setWeekOffset(0)} className="min-h-11 px-2 text-sm font-bold underline">Today</button><button type="button" onClick={() => setWeekOffset(value => value + 1)} className="grid size-11 place-items-center rounded-full border border-espresso/15 bg-cream" aria-label="Next week">→</button></div></div>
      <div className="mt-5 grid grid-cols-7 gap-1 sm:gap-2">{days.map(day => { const state = sessions.find(item => item.day === day); return <div key={day.toDateString()} aria-current={day.toDateString() === now.toDateString() ? 'date' : undefined} className={`grid min-h-16 place-content-center gap-1 rounded-lg text-center text-sm ${state?.status === 'complete' ? 'bg-espresso text-cream' : state ? 'bg-amber/60' : 'bg-card'}`}><span aria-label={day.toLocaleDateString(undefined, { weekday: 'long' })}>{day.toLocaleDateString(undefined, { weekday: 'narrow' })}</span><strong>{day.getDate()}</strong></div> })}</div>
      {sessions.length ? <div className="mt-5 grid gap-2">{sessions.map(item => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-4"><div><p className="text-sm font-bold text-accent">{date(item.day)} · {item.status === 'complete' ? 'Completed' : item.status === 'next' ? 'Up next' : 'Planned'}</p><h3 className="mt-1 text-lg font-bold">{item.title}</h3><p className="text-sm text-accent">{item.duration} min</p></div>{item.status === 'next' && <Link to="/app/workout" className={darkButton}>Open workout <Icon name="arrow" size={16}/></Link>}</article>)}</div> : <div className="mt-5 rounded-xl bg-card p-4"><h3 className="font-bold">{weekOffset < 0 ? 'No workouts logged this week' : 'No workouts scheduled this week'}</h3><p className="mt-1 text-sm text-accent">{weekOffset > 0 ? 'Future sessions appear when this becomes your current week.' : 'Start where you are. A short activity is a good next step.'}</p><Link to="/app/guides" className={`${secondaryButton} mt-3`}>Find a guide</Link></div>}
    </section><aside className="self-start overflow-hidden rounded-[24px] border border-espresso/10 bg-cream"><CharacterImage src={coach.image} alt={`${coach.name}, your coach`} className="aspect-[1.8]" /><div className="p-5"><p className={eyebrow}>Plan notes</p><p className="mt-2 text-lg">{program.focus || 'Find a pace you can repeat.'}</p><Link to="/app/coach?topic=science&guide=lifting" className={`${secondaryButton} mt-4`}>Sets and reps, explained</Link></div></aside></div></>
}
