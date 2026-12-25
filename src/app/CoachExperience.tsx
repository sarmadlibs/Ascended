import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { primaryCoaches, type CoachTone } from '../characters'
import { useAppState } from './AppState'
import { CharacterImage, Icon, PageHeading, card, darkButton, eyebrow, secondaryButton } from './ui'
import { SpecialistDesk } from './Wellness'
import { CoachPicker, coachingVoices } from './CoachPicker'

const prompts = [
  { label: 'I’m new to this', action: 'Learn sets and reps', to: '/app/coach?topic=science&guide=lifting', responses: { Supportive: 'You don’t need to know all the terms. Try one movement slowly and get comfortable with it before adding anything else.', Technical: 'One rep means doing a move once. A set is a group of reps before a break. Try a few slow reps first so you can focus on how the move feels.', Direct: 'Pick one move. Try a few slow repetitions, then take a break. Start there.' } },
  { label: 'I only have 15 minutes', action: 'Open a shorter workout', to: '/app/workout?pace=short', responses: { Supportive: 'Fifteen minutes still counts. Pick “Short on time” to keep the first two moves without having to rush.', Technical: 'Do up to two rounds of each move. Keep the usual breaks between rounds rather than rushing.', Direct: 'Choose “Short on time.” Do the first two moves, then stop.' } },
  { label: 'I’d rather stay seated', action: 'Try a seated side reach', to: '/app/guides?focus=Stretching&pick=reach', responses: { Supportive: 'You don’t have to get down to the floor to get moving. Start with a gentle seated reach and go only as far as feels comfortable.', Technical: 'Sit in a stable chair and keep both feet supported. Reach gently to one side, return to center, then switch sides.', Direct: 'Use a stable chair. Reach gently to each side. Skip anything that hurts.' } },
  { label: 'I’m sore today', action: 'Find a recovery activity', to: '/app/guides?focus=Recovery', responses: { Supportive: 'If you feel mildly sore, a gentle session is an option, not an obligation. You can also rest today.', Technical: 'Mild muscle soreness after an unfamiliar workout is different from sharp or joint pain. Keep movement gentle and stop if pain worsens.', Direct: 'Keep it easy today. Stop if you feel sharp or worsening pain.' } },
  { label: 'I missed last week', action: 'See my weekly plan', to: '/app/plan', responses: { Supportive: 'Nothing was lost. Start with a session you already know and give yourself permission to do less.', Technical: 'You don’t need to make up missed sessions. Repeat a familiar workout with a lighter weight or one fewer round if that feels right.', Direct: 'Don’t double up. Repeat a familiar session at a manageable pace.' } },
  { label: 'I need a moment to reset', action: 'Take a two-minute pause', to: '/app/guides?focus=Mental%20reset&pick=pause', responses: { Supportive: 'It’s okay to pause. Find a comfortable seat or place to stand and take a moment to notice what supports you.', Technical: 'Notice your feet on the floor or your chair beneath you. Let your breathing stay natural; there’s no count to get right.', Direct: 'Pause for two minutes. Sit or stand comfortably. Notice what you can feel under your feet.' } },
  { label: 'What can I cook ahead?', action: 'Open Marco’s meal prep guide', to: '/app/coach?topic=food&guide=bowls', responses: { Supportive: 'Start with one meal you already like. Make a little extra, then use it as the base for lunch tomorrow.', Technical: 'Prep a base like rice or potatoes, a protein food like beans or chicken, and a vegetable. Keep the parts separate so you can mix and match.', Direct: 'Pick a base, a protein, and a vegetable. Make enough for tomorrow too.' } },
  { label: 'Can I add more weight?', action: 'Review lifting basics', to: '/app/coach?topic=science&guide=lifting', responses: { Supportive: 'If your last few movements felt just as steady as your first few, try the smallest increase next time.', Technical: 'Only add weight after you can finish the planned number of movements without rushing or changing how you move.', Direct: 'Control first. Then add the smallest amount of weight available.' } },
] as const

export default function CoachExperience() {
  const [search] = useSearchParams()
  const selection = search.get('topic')
  const topic = selection === 'food' || selection === 'science' ? selection : 'training'
  const { logs } = useAppState()
  return <><PageHeading label="Ask the Coach" heading="You don’t have to figure it out alone." description="Get a clear answer from your coach, a practical meal idea from Marco, or the why behind it from Iris." />
    <nav aria-label="Coaching topics" className="mb-5 flex flex-wrap gap-2">{[['training', 'My coach'], ['food', 'Marco · Food'], ['science', 'Iris · Science']].map(([key, label]) => <Link key={key} to={key === 'training' ? '/app/coach' : `/app/coach?topic=${key}`} aria-current={topic === key ? 'page' : undefined} className={topic === key ? darkButton : secondaryButton}>{label}</Link>)}<Link to="/app/guides?focus=Mental%20reset&pick=pause" className={secondaryButton}>Take a two-minute pause</Link></nav>
    {topic === 'training' ? <TrainingDesk /> : <SpecialistDesk key={topic} topic={topic} />}
    <section className={`${card} mt-5`}><p className={eyebrow}>Coaching notes</p>{logs.coachConversations.length ? <div className="mt-4 grid gap-2">{logs.coachConversations.map(item => <details key={item.id} className="rounded-xl bg-card px-4"><summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">{item.prompt} · {item.coach}</summary><p className="pb-4 text-sm leading-relaxed text-accent">{item.response}</p></details>)}</div> : <p className="mt-3 text-sm text-accent">Save an answer or guide to find it here later.</p>}</section>
  </>
}

function TrainingDesk() {
  const { addCoachConversation, profile, setProfile } = useAppState()
  const [activePrompt, setActivePrompt] = useState(0)
  const current = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const tone = profile.coach.tone
  const prompt = prompts[activePrompt]
  const response = prompt.responses[tone]
  const [sent, setSent] = useState(false)
  function ask(index: number) {
    setActivePrompt(index)
    setSent(false)
  }
  function keepAdvice() {
    addCoachConversation({ coach: current.name, prompt: prompt.label, response })
    setSent(true)
  }
  function chooseCoach(name: string, coachTone: CoachTone) {
    setProfile(previous => ({ ...previous, coach: { name, tone: coachTone } }))
    setSent(false)
  }
  return <>
    <section className={card}><p className={eyebrow}>Ask {current.name}</p><h2 className="mt-1 text-3xl font-medium tracking-[-.04em]">What would help today?</h2><div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
      <div role="group" aria-label="Coaching questions" className="flex flex-wrap content-start gap-2">{prompts.map((item,index) => <button type="button" key={item.label} aria-pressed={activePrompt === index} onClick={() => ask(index)} className={`min-h-11 rounded-full border border-espresso/10 px-4 text-sm font-bold ${activePrompt === index ? 'bg-espresso text-cream' : 'bg-cream hover:bg-card'}`}>{item.label}</button>)}</div>
      <div className="min-w-0 rounded-2xl bg-card p-4 sm:p-6"><div aria-live="polite" className="flex items-start gap-3"><CharacterImage src={current.image} alt="" className="size-11 shrink-0 rounded-full" /><div><p className="text-sm font-bold text-accent">{current.name} · {coachingVoices[tone].label}</p><p className="mt-2 leading-relaxed">{response}</p></div></div><div className="mt-5 flex flex-wrap gap-2"><Link className={darkButton} to={prompt.to}>{prompt.action}<Icon name="arrow" size={16} /></Link><button type="button" className={secondaryButton} onClick={keepAdvice} disabled={sent}>{sent ? 'Added to notes' : 'Save advice'}</button></div></div>
    </div><p className="mt-4 text-sm text-accent">General guidance only. For pain, injury, or medical concerns, ask a qualified professional.</p></section>
    <details className={`${card} mt-5`}><summary className="flex min-h-11 cursor-pointer items-center gap-2 text-base font-bold"><Icon name="settings" size={18} /> Change coach or voice</summary><div className="mt-4"><CoachPicker name={current.name} tone={tone} onChoose={item => chooseCoach(item.name, tone)} onTone={value => chooseCoach(current.name, value)} /></div></details>
  </>
}
