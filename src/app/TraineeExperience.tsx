import TraineeCharacter from '../TraineeCharacter'
import { useAppState } from './AppState'
import type { TraineeAppearance } from './models'
import { Icon, card, eyebrow, title } from './ui'

const colors = ['#FFC671', '#C4775A', '#6F8C7A', '#8A6B9E']
const stages = [
  { name: 'First steps', threshold: 0, change: 'Upright stance' },
  { name: 'Building rhythm', threshold: 120, change: 'Wrist wraps' },
  { name: 'Getting stronger', threshold: 280, change: 'Training weights' },
  { name: 'In your element', threshold: 520, change: 'Milestone badge' },
]

export default function TraineeExperience() {
  const { profile, logs, setProfile } = useAppState()
  const appearance = profile.trainee.appearance
  const next = stages[profile.trainee.stage + 1]
  const currentThreshold = stages[profile.trainee.stage].threshold
  const nextThreshold = next?.threshold ?? currentThreshold + 1
  const stageProgress = next ? Math.max(0, Math.min(100, (profile.trainee.xp - currentThreshold) / (nextThreshold - currentThreshold) * 100)) : 100
  const updateAppearance = (patch: Partial<TraineeAppearance>) => setProfile(previous => ({ ...previous, trainee: { ...previous.trainee, appearance: { ...previous.trainee.appearance, ...patch } } }))
  const quests = [
    { label: 'Complete three sessions', value: Math.min(3, logs.summary.completedWorkouts), target: 3, reward: '+60 XP' },
    { label: 'Train twice in one week', value: Math.min(2, logs.summary.streak), target: 2, reward: 'Motion tee' },
    { label: 'Finish a session when tired', value: logs.workouts.some(item => item.readiness === 'Tired') ? 1 : 0, target: 1, reward: 'Recovery badge' },
  ]
  return <><p className={eyebrow}>Your evolving self</p><h1 className={`mt-2 ${title}`}>Build the habit. Watch it show.</h1><div className="mt-7 grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
    <section className="relative overflow-hidden rounded-[28px] bg-espresso p-5 text-cream sm:p-7"><div className="relative z-10 flex items-center justify-between"><div><p className="text-xs font-bold text-amber">Stage {profile.trainee.stage + 1} of 4</p><h2 className="mt-1 text-3xl font-medium">{profile.trainee.name}</h2></div><span className="rounded-full bg-cream/10 px-3 py-2 text-xs font-bold">{profile.trainee.xp} XP</span></div><TraineeCharacter name={profile.trainee.name} photo="" color={appearance.color} stage={profile.trainee.stage} variant="full" className="relative z-10 mx-auto mt-5 aspect-[.75] w-full max-w-[330px]" /><div className="pointer-events-none absolute -right-20 -bottom-24 size-72 rounded-full bg-amber/10 blur-3xl" /><div className="relative z-10 mt-5"><div className="flex justify-between text-xs font-bold"><span>{stages[profile.trainee.stage].name}</span><span>{next ? `${next.threshold - profile.trainee.xp} XP to ${next.name}` : 'Top stage reached'}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-cream/10"><div className="h-full rounded-full bg-amber transition-[width] duration-700" style={{ width: `${stageProgress}%` }} /></div></div></section>
    <div className="grid gap-5"><section className={card}><div className="flex flex-wrap items-end justify-between gap-3"><div><p className={eyebrow}>Weekly growth quests</p><h2 className="mt-1 text-2xl font-medium">Three reasons to come back.</h2></div><span className="rounded-full bg-amber px-3 py-2 text-xs font-bold">Resets Monday</span></div><div className="mt-5 grid gap-2">{quests.map(quest => { const complete = quest.value >= quest.target; return <article key={quest.label} className="flex min-h-[68px] items-center gap-3 rounded-2xl bg-card p-3"><span className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold ${complete ? 'bg-amber' : 'bg-cream'}`}>{complete ? <Icon name="check" size={17}/> : `${quest.value}/${quest.target}`}</span><span className="min-w-0 flex-1"><strong className="block text-sm">{quest.label}</strong><span className="text-xs text-accent">{complete ? 'Complete' : 'In progress'}</span></span><span className="text-xs font-bold text-accent">{quest.reward}</span></article>})}</div></section>
      <section className="rounded-[24px] bg-amber p-5 sm:p-7"><p className={eyebrow}>Evolution path</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{stages.map((stage,index) => <article key={stage.name} className={`rounded-2xl p-4 ${index <= profile.trainee.stage ? 'bg-espresso text-cream' : 'bg-cream/65 text-accent'}`}><span className="text-[10px] font-bold">{index <= profile.trainee.stage ? 'UNLOCKED' : `${stage.threshold} XP`}</span><p className="mt-7 text-sm font-bold">{stage.name}</p><p className="mt-1 text-[11px] opacity-70">{stage.change}</p></article>)}</div></section>
      <section className={card}><p className={eyebrow}>Make it yours</p><div className="mt-5 grid gap-6 sm:grid-cols-[1fr_1fr_1fr]"><div><p className="text-sm font-bold">Signature color</p><div className="mt-3 flex gap-2">{colors.map(color => <button type="button" key={color} aria-label={`Choose ${color}`} onClick={() => updateAppearance({ color })} className={`size-9 rounded-full border-4 border-cream shadow transition hover:scale-110 ${appearance.color === color ? 'ring-3 ring-espresso' : ''}`} style={{ backgroundColor: color }} />)}</div></div><AppearanceSelect label="Build" value={appearance.build} options={['balanced','athletic','power']} onChange={build => updateAppearance({ build: build as TraineeAppearance['build'] })} /><AppearanceSelect label="Kit" value={appearance.kit} options={['classic','motion','pro']} onChange={kit => updateAppearance({ kit: kit as TraineeAppearance['kit'] })} /></div></section>
    </div>
  </div></>
}

function AppearanceSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<select value={value} onChange={event => onChange(event.target.value)} className="min-h-11 rounded-xl bg-card px-3 text-sm font-bold">{options.map(option => <option key={option}>{option[0].toUpperCase() + option.slice(1)}</option>)}</select></label>
}
