import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { specialists } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'

const food = [
  { id: 'bowls', title: 'Prep a mix-and-match bowl', intro: 'Start with foods you already like. This example scales without a special shopping trip.', steps: ['Choose a base: cooked rice, potatoes, or another grain.', 'Add cooked beans, tofu, eggs, or chicken.', 'Add vegetables and a flavor you enjoy, like lemon and olive oil.'] },
  { id: 'breakfast', title: 'Build a quick breakfast', intro: 'Set out what you need the night before so breakfast is one less decision.', steps: ['Put oats and plain yogurt or a fortified soy alternative in a bowl.', 'Add fruit and a spoonful of nuts or seeds if you tolerate them.', 'Refrigerate overnight or eat it right away.'] },
  { id: 'after', title: 'Eat after a workout', intro: 'You don’t need a special shake or a race against the clock.', steps: ['Have some water.', 'When you’re ready to eat, pick an ordinary meal with a source of protein and some carbohydrates.', 'Try eggs and toast, tofu and rice, or yogurt and fruit.'] },
]

const science = [
  { id: 'supplements', title: 'Do I need supplements?', intro: 'Most beginners don’t need supplements to get started. Put your time and money into regular meals, sleep, and a plan you can repeat.', steps: ['Protein powder is a convenient food option, not a requirement.', 'Creatine has evidence for some repeated, short bursts of effort; it’s optional, not a substitute for training.', 'Check with a pharmacist or clinician before taking supplements if you take medication, have a health condition, are pregnant, or are under 18. Skip products that promise quick fixes.'] },
  { id: 'lifting', title: 'What are sets and reps?', intro: 'One rep means doing a movement once. A set is a group of those repetitions before a break.', steps: ['“2 sets of 8” means do the move 8 times, rest, then do it 8 more times.', 'Start light enough to move smoothly and stay in control.', 'If a movement causes sharp pain, stop rather than pushing through.'] },
  { id: 'soreness', title: 'Do I need to feel sore?', intro: 'Soreness isn’t a score. You can make progress without feeling sore the next day.', steps: ['After an unfamiliar workout, mild muscle soreness is common.', 'Try gentle movement or a rest day if you’re uncomfortable.', 'If pain is sharp, worsening, or affects how you move, pause and seek qualified advice.'] },
]

export function SpecialistDesk({ topic }: { topic: 'food' | 'science' }) {
  const { addCoachConversation, logs } = useAppState()
  const [search, setSearch] = useSearchParams()
  const isFood = topic === 'food'
  const person = specialists[isFood ? 0 : 1]
  const guides = isFood ? food : science
  const guide = guides.find(item => item.id === search.get('guide')) ?? guides[0]
  const alreadySaved = logs.coachConversations.some(item => item.coach === person.name && item.prompt === guide.title)
  return <div className="grid gap-5 lg:grid-cols-[.72fr_1.28fr]">
    <aside className="self-start overflow-hidden rounded-[24px] border border-espresso/10 bg-cream"><CharacterImage src={person.actionImage} alt={person.name} className="aspect-[1.65] lg:aspect-[1.1]" /><div className="p-5"><p className={eyebrow}>{person.role}</p><h2 className="mt-2 text-3xl font-medium">{person.name}</h2><p className="mt-2 text-sm leading-relaxed text-accent">{person.description}</p></div></aside>
    <section className={card}><p className={eyebrow}>{isFood ? 'The kitchen' : 'The science desk'}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a guide">{guides.map(item => <button key={item.id} type="button" aria-pressed={guide.id === item.id} onClick={() => setSearch({ topic, guide: item.id }, { preventScrollReset: true })} className={guide.id === item.id ? darkButton : secondaryButton}>{item.title}</button>)}</div>
      <div key={guide.id} className="mt-6 rounded-2xl bg-card p-5 motion-safe:animate-arrive"><h2 className="text-2xl font-medium">{guide.title}</h2><p className="mt-3 leading-relaxed text-accent">{guide.intro}</p><ol className="mt-5 grid list-decimal gap-3 pl-5 text-sm leading-relaxed marker:font-bold">{guide.steps.map(step => <li key={step}>{step}</li>)}</ol></div>
      {isFood ? <MealChecklist key={guide.id} /> : <p className="mt-5 text-sm text-accent">Read more: <a className="inline-flex min-h-11 items-center font-bold underline" href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-Consumer/" target="_blank" rel="noreferrer">NIH supplement guide <span className="sr-only">(opens in a new tab)</span></a></p>}
      <button type="button" disabled={alreadySaved} className={`${darkButton} mt-5`} onClick={() => addCoachConversation({ coach: person.name, prompt: guide.title, response: `${guide.intro} ${guide.steps.join(' ')}` })}>{alreadySaved ? 'Saved to coaching notes' : 'Save this guide'} <Icon name="check" size={17} /></button>
    </section>
  </div>
}

function MealChecklist() {
  const [servings, setServings] = useState(2)
  const [items, setItems] = useState<string[]>([])
  return <fieldset className="mt-6"><legend className="text-sm font-bold">Make a simple prep plan</legend><label className="mt-2 flex flex-wrap items-center gap-3 text-sm">Number of portions<select className="min-h-11 rounded-xl bg-card px-3 font-bold" value={servings} onChange={event => setServings(Number(event.target.value))}>{[1, 2, 3, 4].map(count => <option key={count}>{count}</option>)}</select></label>
    {['Choose ingredients', `Set out ${servings} ${servings === 1 ? 'container' : 'containers'}`, 'Pack and refrigerate any leftovers promptly'].map((item, index) => <label key={index} className="mt-2 flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={items.includes(item)} onChange={() => setItems(previous => previous.includes(item) ? previous.filter(entry => entry !== item) : [...previous, item])} className="size-5 accent-[#453421]" />{item}</label>)}<p className="mt-2 text-sm text-accent">This checklist stays on this screen. Save the guide to find the instructions again.</p>
  </fieldset>
}

export const moves = [
  { id: 'chair', label: 'Sit down and stand up', category: 'Strength', seconds: 45, cue: 'Use a stable chair. Sit gently, then stand up. Repeat slowly and rest whenever you need to.' },
  { id: 'wall', label: 'Wall push-up', category: 'Strength', seconds: 45, cue: 'Put your hands on a wall at shoulder height. Bend your arms to lean toward the wall, then push away.' },
  { id: 'row', label: 'One-arm dumbbell pull', category: 'Strength', seconds: 60, cue: 'Support one hand on a stable surface. Pull a light dumbbell toward your hip and lower it slowly. Switch sides halfway through.' },
  { id: 'slide', label: 'Wall slide', category: 'Mobility', seconds: 60, cue: 'Stand with your back near a wall. Slide your arms slowly upward only as far as is comfortable, then lower them.' },
  { id: 'ankle', label: 'Ankle circles', category: 'Mobility', seconds: 60, cue: 'Sit in a stable chair and lift one foot slightly. Draw slow circles with your toes, then switch feet.' },
  { id: 'reach', label: 'Seated side reach', category: 'Stretching', seconds: 60, cue: 'Sit tall and reach one arm up and slightly over. Keep breathing and switch sides halfway through.' },
  { id: 'cat', label: 'Gentle back movement', category: 'Yoga', seconds: 60, cue: 'On hands and knees, round your back gently as you breathe out. Return to neutral as you breathe in. Stay in a comfortable range.' },
  { id: 'walk', label: 'Easy walk', category: 'Recovery', seconds: 120, cue: 'Walk at a pace where you can talk easily. Indoors is fine. If walking isn’t comfortable, choose a seated move instead.' },
  { id: 'pause', label: 'Two-minute pause', category: 'Mental reset', seconds: 120, cue: 'Sit or stand somewhere comfortable. Notice your feet or the chair beneath you. Let your breathing stay natural. If focusing on breath feels uncomfortable, notice a sound or object instead.' },
] as const
type Move = typeof moves[number]

export function GuideBuilder() {
  const [search, setSearch] = useSearchParams()
  const categories = ['All', ...new Set(moves.map(move => move.category))]
  const category = categories.find(item => item === search.get('focus')) ?? 'All'
  const source = search.get('pick')
  const [selected, setSelected] = useState<string[]>(() => source && moves.some(move => move.id === source) ? [source] : [])
  const [index, setIndex] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [remaining, setRemaining] = useState(0)
  const activityHeading = useRef<HTMLHeadingElement>(null)
  const plan = selected.map(id => moves.find(move => move.id === id)!).filter(Boolean)
  const active = index === null ? undefined : plan[index]
  const total = plan.reduce((result, move) => result + move.seconds, 0)
  useEffect(() => {
    if (active) activityHeading.current?.focus()
  }, [active])
  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setRemaining(seconds)
      if (!seconds) setEndsAt(null)
    }
    const timer = window.setInterval(tick, 200)
    return () => window.clearInterval(timer)
  }, [endsAt])
  function loadStep(step: number) {
    setEndsAt(null)
    setRemaining(plan[step].seconds)
    setIndex(step)
    setFinished(false)
  }
  function add(move: Move) {
    setSelected(previous => previous.includes(move.id) ? previous.filter(id => id !== move.id) : previous.length < 4 ? [...previous, move.id] : previous)
    setFinished(false)
  }
  return <><PageHeading label="Guide Builder" heading="A little goes a long way." description="Pick up to four short activities. Follow them in order, or use just one when that’s what you have time for." action={<Link to="/app/library" className={secondaryButton}>Movement library</Link>} />
    {active && index !== null ? <section className={card}><p className={eyebrow}>Step {index + 1} of {plan.length} · {active.category}</p><h2 ref={activityHeading} tabIndex={-1} className="mt-3 text-3xl font-medium">{active.label}</h2><p className="mt-3 max-w-2xl leading-relaxed text-accent">{active.cue}</p><p role="timer" aria-label="Time remaining" className="mt-6 text-5xl font-medium tabular-nums">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p><div className="mt-6 flex flex-wrap gap-2"><button type="button" className={darkButton} onClick={() => { if (endsAt !== null) { setRemaining(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))); setEndsAt(null) } else { const time = remaining || active.seconds; setRemaining(time); setEndsAt(Date.now() + time * 1000) } }}>{endsAt !== null ? 'Pause timer' : remaining === active.seconds ? 'Start timer' : remaining ? 'Resume timer' : 'Restart timer'}</button><button type="button" className={secondaryButton} onClick={() => { if (index + 1 < plan.length) loadStep(index + 1); else { setEndsAt(null); setIndex(null); setFinished(true) } }}>{index + 1 < plan.length ? 'Next activity' : 'Finish guide'}</button><button type="button" className={secondaryButton} onClick={() => { setEndsAt(null); setIndex(null) }}>Back to builder</button></div></section> : <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
      <section className={card}><div className="flex flex-wrap gap-2" role="group" aria-label="Activity type">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => { const params = new URLSearchParams(search); if (item === 'All') params.delete('focus'); else params.set('focus', item); setSearch(params, { preventScrollReset: true }) }} className={category === item ? darkButton : secondaryButton}>{item}</button>)}</div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">{moves.filter(move => category === 'All' || move.category === category).map(move => <button type="button" key={move.id} aria-pressed={selected.includes(move.id)} disabled={selected.length >= 4 && !selected.includes(move.id)} onClick={() => add(move)} className={`flex min-h-24 flex-col items-start gap-1 rounded-2xl border p-4 text-left disabled:opacity-60 ${selected.includes(move.id) ? 'border-accent bg-amber/45' : 'border-espresso/10 bg-card hover:border-accent'}`}><span className="text-sm text-accent">{move.category} · {move.seconds} sec</span><strong>{move.label}</strong><span className="text-sm font-bold">{selected.includes(move.id) ? '✓ Added' : '+ Add to guide'}</span></button>)}</div>
      </section>
      <aside className={`${card} self-start`}><p className={eyebrow}>Your guide</p><h2 className="mt-2 text-2xl font-medium">{plan.length ? `${plan.length} ${plan.length === 1 ? 'activity' : 'activities'} · ${Math.ceil(total / 60)} min` : 'Start with one thing'}</h2>
        {finished && <p role="status" className="mt-3 rounded-xl bg-amber/45 p-3 text-sm font-bold">Guide complete. Take a moment before moving on.</p>}
        {plan.length ? <ol className="mt-3 grid list-decimal gap-1 pl-5">{plan.map(move => <li key={move.id}><div className="flex min-h-11 items-center justify-between gap-2 text-sm">{move.label}<button type="button" onClick={() => add(move)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-card" aria-label={`Remove ${move.label}`}><Icon name="close" size={16} /></button></div></li>)}</ol> : <p className="mt-3 text-sm leading-relaxed text-accent">Choose a card to build your guide. Consider starting with the two-minute pause.</p>}
        {plan.length > 0 && <button type="button" onClick={() => loadStep(0)} className={`${darkButton} mt-5 w-full`}>Open my guide <Icon name="arrow" size={17} /></button>}<p className="mt-4 text-sm text-accent">Guides are for general wellness and don’t change your training log.</p>
      </aside>
    </div>}</>
}

export function GuideBuilderRoute() {
  const [search] = useSearchParams()
  return <GuideBuilder key={search.get('pick') ?? 'custom'} />
}
