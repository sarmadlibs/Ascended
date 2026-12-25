import { useState } from 'react'
import { Link } from 'react-router'
import { useAppState } from './AppState'
import type { TraineeAppearance } from './models'
import { Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'
import { TraineeLook, TraineeLookControls } from './TraineeLook'

const stages = [
  { name: 'First steps', threshold: 0 },
  { name: 'Building rhythm', threshold: 120 },
  { name: 'Getting stronger', threshold: 280 },
  { name: 'In your element', threshold: 520 },
]

export default function TraineeExperience() {
  const { profile, logs, setProfile, authStatus } = useAppState()
  const [edits, setEdits] = useState<Partial<TraineeAppearance>>({})
  const appearance = { ...profile.trainee.appearance, ...edits }
  const hasEdits = Object.keys(edits).length > 0
  const stage = Math.min(stages.length - 1, Math.max(0, Math.floor(profile.trainee.stage) || 0))
  const next = stages[stage + 1]
  const currentThreshold = stages[stage].threshold
  const nextThreshold = next?.threshold ?? currentThreshold + 1
  const stageProgress = next ? Math.max(0, Math.min(100, (profile.trainee.xp - currentThreshold) / (nextThreshold - currentThreshold) * 100)) : 100
  const saveAppearance = () => {
    setProfile(previous => ({ ...previous, trainee: { ...previous.trainee, appearance: { ...previous.trainee.appearance, ...edits } } }))
    setEdits({})
  }
  const today = new Date()
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (today.getDay() + 6) % 7)
  const thisWeek = logs.workouts.filter(item => new Date(item.completedAt) >= monday && new Date(item.completedAt) <= today).length
  return <><PageHeading label="Your trainee" heading="A look that’s yours." description="Change how your trainee looks any time. The progress you’ve earned stays with you." />
    <section className="grid items-center gap-6 pb-4 md:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] md:gap-8">
      <TraineeLook name={profile.trainee.name} appearance={appearance} className="mx-auto w-full max-w-[185px] sm:max-w-[235px] md:max-w-[330px]" />
      <div><h2 className="mb-4 text-2xl font-medium">Customize appearance</h2><TraineeLookControls appearance={appearance} onChange={patch => setEdits(previous => ({ ...previous, ...patch }))} /><div className="mt-5 flex flex-wrap gap-2"><button type="button" className={darkButton} disabled={!hasEdits} onClick={saveAppearance}>{authStatus === 'guest' ? 'Apply to preview' : 'Save appearance'}</button>{hasEdits && <button type="button" className={secondaryButton} onClick={() => setEdits({})}>Cancel changes</button>}</div></div>
    </section>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <section className={card}><p className={eyebrow}>Stage {stage + 1} of 4</p><h2 className="mt-1 text-2xl font-medium">{stages[stage].name}</h2><div className="mt-3 flex flex-wrap justify-between gap-2 text-sm font-bold"><span>{profile.trainee.xp} experience points</span><span>{next ? `${Math.max(0, next.threshold - profile.trainee.xp)} points to next stage` : 'Top stage reached'}</span></div><progress aria-label="Progress to next trainee stage" className="mt-2 h-2 w-full accent-[#754b3d]" max={100} value={stageProgress} /><ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{stages.map((item,index) => <li key={item.name} aria-current={index === stage ? 'step' : undefined} className={`rounded-xl p-3 text-sm ${index === stage ? 'bg-amber' : 'bg-card'}`}><strong className="block">{item.name}</strong><span>{index <= stage ? 'Reached' : `${item.threshold} points`}</span></li>)}</ul></section>
      <section className={card}><p className={eyebrow}>This week</p><h2 className="mt-1 text-2xl font-medium">{thisWeek} {thisWeek === 1 ? 'workout' : 'workouts'} completed</h2><p className="mt-3 text-sm text-accent">Each completed workout adds 40 trainee experience points. Loyalty points are tracked separately in Member Rewards.</p><Link to="/app/rewards" className={`${secondaryButton} mt-4`}>See Member Rewards <Icon name="arrow" size={16} /></Link></section>
    </div>
  </>
}
