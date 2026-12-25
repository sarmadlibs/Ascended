import { Link } from 'react-router'
import { useAppState } from './AppState'
import { Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'

const collections = [
  { name: 'Gym memberships', detail: 'Potential full-year passes', shape: 'member' },
  { name: 'Training gear', detail: 'Gym apparel and accessories', shape: 'gear' },
  { name: 'Fitness classes', detail: 'Studio classes and workshops', shape: 'class' },
  { name: 'Nutrition essentials', detail: 'A considered supplement selection', shape: 'fuel' },
] as const

function ObjectArt({ shape }: { shape: typeof collections[number]['shape'] }) {
  return <svg viewBox="0 0 160 95" aria-hidden="true" className="h-24 w-full text-accent"><ellipse cx="80" cy="76" rx="53" ry="10" fill="currentColor" opacity=".14"/><g fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    {shape === 'member' && <><rect x="38" y="22" width="85" height="51" rx="9" fill="#ffdba3"/><path d="m54 56 12-13 8 8 14-17 12 13h8M51 63h59"/></>}
    {shape === 'gear' && <><path d="m62 20-19 9-11 16 17 11 9-9v28h44V47l9 9 17-11-11-16-19-9q-18 24-36 0Z" fill="#ffdba3"/><path d="M72 52h16"/></>}
    {shape === 'class' && <><path d="m43 63 59-36 18 9-60 37Z" fill="#ffdba3"/><path d="M62 70q11 6 2 11l58-36q7-7-2-9M56 61l53-32"/></>}
    {shape === 'fuel' && <><rect x="59" y="32" width="42" height="45" rx="8" fill="#ffdba3"/><path d="M62 32V20h36v12M69 49h22v15H69Z"/></>}
  </g></svg>
}

export default function MemberPerks({ store = false }: { store?: boolean }) {
  const { logs, authStatus } = useAppState()
  const byDay = [...new Set(logs.workouts.map(workout => new Date(workout.completedAt)).filter(date => !Number.isNaN(date.getTime())).map(date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())))].sort((a, b) => a - b)
  const firstWeek = byDay.some((day, index) => index > 0 && day - byDay[index - 1] <= 6 * 86_400_000)
  const milestones = [
    { name: 'First-week consistency', detail: 'Train on two different days within seven days.', value: firstWeek ? 2 : byDay.length ? 1 : 0, target: 2 },
    { name: 'Find your rhythm', detail: 'Finish six workouts at your own pace.', value: logs.summary.completedWorkouts, target: 6 },
    { name: 'Build something lasting', detail: 'Finish twelve workouts. Missed days don’t erase progress.', value: logs.summary.completedWorkouts, target: 12 },
  ]
  return <><PageHeading label={store ? 'Ascended Store' : 'Member Rewards'} heading={store ? 'Good kit. No guesswork.' : 'Showing up adds up.'} description={store ? 'A preview of what we’d like to bring to members. Shopping isn’t open yet.' : 'See what you’ve earned for showing up. Partner rewards and redemptions aren’t open yet.'} action={<span className="rounded-full border border-accent/20 bg-cream px-4 py-2 text-sm font-bold">Coming soon</span>} />
    {!store && <section className="mb-5 grid gap-5 rounded-[24px] border border-espresso/10 bg-cream p-5 sm:grid-cols-[.7fr_1.3fr] sm:p-7"><div className="self-start rounded-2xl bg-amber/45 p-5"><p className={eyebrow}>Points balance</p><p className="mt-2 text-5xl font-medium tabular-nums">{logs.summary.points.toLocaleString()}</p><p className="mt-3 inline-flex rounded-full bg-cream px-3 py-2 text-sm font-bold">2x early member points</p><p className="mt-3 text-sm leading-relaxed text-accent">{authStatus === 'authenticated' ? 'New completed workouts earn double loyalty points during the beta. Trainee experience points are separate.' : 'Sign in to earn early member points on completed workouts.'}</p></div><div><h2 className="text-2xl font-medium">Consistency milestones</h2><div className="mt-3 grid gap-2">{milestones.map(item => <div key={item.name} className="rounded-xl bg-card p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{item.name}</h3><span className="text-sm font-bold text-accent">{item.value >= item.target ? 'Reached' : `${item.value} / ${item.target}`}</span></div><p className="mt-1 text-sm text-accent">{item.detail}</p><progress className="mt-3 h-2 w-full accent-[#754b3d]" aria-label={item.name} max={item.target} value={Math.min(item.target, item.value)} /></div>)}</div></div></section>}
    <section className={card}><p className={eyebrow}>{store ? 'Collection preview' : 'Potential partner rewards'}</p><h2 className="mt-2 text-2xl font-medium">{store ? 'A first look at the shelves.' : 'What we’re exploring for members.'}</h2><div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">{collections.map(item => <article key={item.name} className="min-w-0 overflow-hidden rounded-2xl border border-espresso/10 bg-cream"><div className="relative isolate grid min-h-32 place-items-center overflow-hidden bg-amber/25"><div className="absolute inset-0 grid place-items-center blur-[4px]"><ObjectArt shape={item.shape} /></div><span className="z-10 rounded-full border border-espresso/12 bg-cream/95 px-3 py-1.5 text-sm font-bold">Locked preview</span></div><div className="p-4"><h3 className="font-bold">{item.name}</h3><p className="mt-1 text-sm text-accent">{item.detail}</p></div></article>)}</div><p className="mt-5 text-sm leading-relaxed text-accent">Examples only. Partners, availability, and terms aren’t confirmed. Nothing can be purchased or redeemed here yet.</p><div className="mt-5 flex flex-wrap gap-2"><Link className={darkButton} to="/app/today">Back to Today <Icon name="arrow" size={16} /></Link><Link className={secondaryButton} to={store ? '/app/rewards' : '/app/store'}>{store ? 'See my rewards' : 'Preview the store'}</Link></div></section>
  </>
}
