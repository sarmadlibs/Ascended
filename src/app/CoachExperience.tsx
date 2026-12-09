import { useState } from 'react'
import { primaryCoaches, specialists, type CoachTone } from '../characters'
import { useAppState } from './AppState'
import { backend, type CoachContext } from './backend'
import { normalizeCoachQuestion, safetyGate } from './coachSafety'
import { CharacterImage, Icon, card, eyebrow, title } from './ui'

const prompts = [
  { label: 'I’m sore today', responses: { Supportive: 'Soreness is information, not a test. We can keep the pattern and reduce the load, or take a recovery session.', Technical: 'Let’s separate general soreness from joint pain. If it’s muscular and easing as you move, reduce load and extend the warm-up.', Direct: 'Don’t chase soreness. Warm up, reassess, and cut the load if your movement is off.' } },
  { label: 'I only have 15 minutes', responses: { Supportive: 'Fifteen focused minutes still counts. We’ll keep two movements and leave the extras without guilt.', Technical: 'We’ll retain the squat and pull patterns, use two working sets, and preserve normal rest.', Direct: 'Two moves. Two sets. No extras. Start now.' } },
  { label: 'Can I add more weight?', responses: { Supportive: 'If your last reps looked like your first, a small increase is a good next step.', Technical: 'Add the smallest available increment only if you completed every prescribed rep at the target tempo.', Direct: 'Clean reps first. If they were clean, add the smallest plate.' } },
  { label: 'I missed last week', responses: { Supportive: 'Nothing was lost. We’ll use your first set to find today’s level and continue from there.', Technical: 'One missed week does not require a reset. Repeat the last load with one fewer working set if needed.', Direct: 'No punishment. Repeat the last session and move on.' } },
] as const

export default function CoachExperience() {
  const { addCoachConversation, logs, profile, program, setProfile } = useAppState()
  const [activePrompt, setActivePrompt] = useState(0)
  const current = primaryCoaches.find(item => item.name === profile.coach.name) ?? primaryCoaches[0]
  const tone = profile.coach.tone
  const prompt = prompts[activePrompt]
  const response = prompt.responses[tone]
  const [sent, setSent] = useState(false)
  const [question, setQuestion] = useState('')
  const [freeAnswer, setFreeAnswer] = useState<string | null>(null)
  const [freeKind, setFreeKind] = useState<'live' | 'gate' | 'fallback' | null>(null)
  const [freeBusy, setFreeBusy] = useState(false)
  function stripTags(value: string) {
    return value.replace(/<[^>]+>/g, '')
  }
  async function askFree() {
    const text = question.trim()
    if (!text || freeBusy) return
    setFreeBusy(true)
    setFreeAnswer(null)
    setFreeKind(null)
    /* Safety first: a gated question is answered locally and never
       sent to the AI coach. */
    const gate = safetyGate(normalizeCoachQuestion(text))
    if (gate) {
      setFreeAnswer(gate)
      setFreeKind('gate')
      addCoachConversation({ coach: current.name, prompt: text, response: stripTags(gate) })
      setFreeBusy(false)
      return
    }
    const context: CoachContext = {
      level: profile.preferences.experience,
      goal: profile.preferences.goal,
      coachName: current.name,
      coachTone: tone,
      currentDay: program.nextWorkout?.title,
      recentSessions: logs.workouts.slice(0, 3).map(session => ({
        title: session.title,
        completedAt: session.completedAt,
        duration: session.duration,
      })),
    }
    try {
      const { reply } = await backend.askCoach(text, context)
      const clean = reply.replace(/\*\*/g, '')
      setFreeAnswer(clean)
      setFreeKind('live')
      addCoachConversation({ coach: current.name, prompt: text, response: clean })
    } catch {
      /* The live coach could not be reached. Say so plainly and fall
         back to the standard guidance for the current check-in. */
      setFreeAnswer(response)
      setFreeKind('fallback')
      addCoachConversation({ coach: current.name, prompt: text, response })
    } finally {
      setFreeBusy(false)
    }
  }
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
  return <><p className={eyebrow}>Your coach desk</p><h1 className={`mt-2 ${title}`}>Coaching that speaks like a person.</h1><div className="mt-7 grid gap-5 lg:grid-cols-[.72fr_1.28fr]"><section className="overflow-hidden rounded-[28px] bg-espresso text-cream"><CharacterImage src={current.actionImage} alt={`${current.name}, your coach`} className="aspect-[1.05]" /><div className="p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold text-amber">PRIMARY COACH</p><h2 className="mt-1 text-3xl font-medium">{current.name}</h2></div><span className="rounded-full bg-cream/10 px-3 py-2 text-xs font-bold">{tone}</span></div><p className="mt-3 text-sm leading-relaxed text-cream/60">{current.description}</p><div className="mt-5 flex flex-wrap gap-2">{(['Supportive','Technical','Direct'] as CoachTone[]).map(item => <button type="button" key={item} onClick={() => chooseCoach(current.name, item)} className={`min-h-10 rounded-full px-3 text-xs font-bold ${tone === item ? 'bg-amber text-espresso' : 'bg-cream/8'}`}>{item}</button>)}</div></div></section>
    <section className={`${card} flex min-h-[550px] flex-col`}><div><p className={eyebrow}>Quick check-in</p><h2 className="mt-1 text-3xl font-medium tracking-[-.04em]">What’s on your mind?</h2><div className="mt-5 flex flex-wrap gap-2">{prompts.map((item,index) => <button type="button" key={item.label} onClick={() => ask(index)} className={`min-h-11 rounded-full px-4 text-xs font-bold ${activePrompt === index ? 'bg-espresso text-cream' : 'bg-card'}`}>{item.label}</button>)}</div></div><div key={`${activePrompt}-${tone}`} className="mt-8 flex-1 motion-safe:animate-arrive"><div className="ml-auto max-w-[75%] rounded-[22px_22px_4px_22px] bg-amber p-4 text-sm font-bold">{prompt.label}</div><div className="mt-4 flex max-w-[88%] gap-3"><CharacterImage src={current.image} alt="" className="size-11 shrink-0 rounded-full" /><div className="rounded-[4px_22px_22px_22px] bg-card p-5"><p className="text-xs font-bold text-accent">{current.name} · {tone}</p><p className="mt-2 text-lg leading-relaxed">{response}</p><p className="mt-4 text-xs leading-relaxed text-accent">This guidance is designed for general training decisions. Pain, injury, or medical concerns need a qualified professional.</p></div></div></div><div className="mt-6 flex items-center justify-between gap-3 border-t border-espresso/10 pt-5"><span className="text-xs text-accent">{sent ? 'Saved to your coaching history' : 'Useful advice can be saved with your logs.'}</span><button type="button" onClick={keepAdvice} disabled={sent} className="min-h-11 rounded-full bg-espresso px-5 text-xs font-bold text-cream disabled:opacity-40">{sent ? 'Saved' : 'Keep this advice'}</button></div></section></div>
    <section className={`${card} mt-5`}><p className={eyebrow}>Ask your coach</p><h2 className="mt-1 text-3xl font-medium tracking-[-.04em]">Ask anything, in your own words.</h2><p className="mt-2 text-sm leading-relaxed text-accent">This is an AI coach, not a person. It answers from your goal, your level, and your recent sessions.</p><div className="mt-5 flex flex-col gap-2 sm:flex-row"><input type="text" value={question} onChange={event => setQuestion(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') void askFree() }} placeholder="Ask about rest, form, soreness, or your week..." aria-label="Ask your coach a question" className="min-h-12 flex-1 rounded-full bg-card px-5 text-sm outline-none placeholder:text-accent focus:ring-2 focus:ring-amber" /><button type="button" onClick={() => void askFree()} disabled={freeBusy || !question.trim()} className="min-h-12 rounded-full bg-espresso px-6 text-xs font-bold text-cream disabled:opacity-40">Ask</button></div>{freeBusy && <p className="mt-5 text-sm font-bold text-accent">Thinking...</p>}{freeAnswer && freeKind === 'gate' && <div className="mt-5 rounded-2xl bg-card p-5"><p className="text-xs font-bold text-accent">{current.name} · answered on your device</p><p className="mt-2 text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: freeAnswer }} /><p className="mt-4 text-xs leading-relaxed text-accent">Sensitive topics stay on your device and are never sent to the live coach.</p></div>}{freeAnswer && freeKind !== 'gate' && <div className="mt-5 rounded-2xl bg-card p-5"><p className="text-xs font-bold text-accent">{current.name} · {freeKind === 'live' ? 'live answer from your AI coach' : 'standard guidance'}</p><p className="mt-2 text-lg leading-relaxed">{freeAnswer}</p>{freeKind === 'fallback' && <p className="mt-4 text-xs leading-relaxed text-accent">The live coach could not be reached, so here is the standard guidance for this check-in.</p>}</div>}</section>
    <section className="mt-5"><div className="flex items-end justify-between"><div><p className={eyebrow}>Specialist bench</p><h2 className="mt-1 text-3xl font-medium">The right expert, right when needed.</h2></div><span className="hidden text-xs font-bold text-accent sm:block">Included in your coaching team</span></div><div className="mt-4 grid gap-4 sm:grid-cols-2">{specialists.map(specialist => <article key={specialist.name} className="grid overflow-hidden rounded-[24px] bg-cream sm:grid-cols-[170px_1fr]"><CharacterImage src={specialist.actionImage} alt={`${specialist.name}, ${specialist.role}`} className="min-h-52" /><div className="p-5"><p className="text-xs font-bold text-accent">{specialist.role}</p><h3 className="mt-1 text-2xl font-medium">{specialist.name}</h3><p className="mt-2 text-sm leading-relaxed">{specialist.description}</p><button type="button" onClick={() => { const specialistPrompt = specialist.name === 'Marco' ? 'How should I fuel today?' : 'Why does this plan work?'; addCoachConversation({ coach: specialist.name, prompt: specialistPrompt, response: specialist.description }) }} className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-bold">Save specialist note <Icon name="arrow" size={15}/></button></div></article>)}</div></section>
    {logs.coachConversations.length > 0 && <section className={`${card} mt-5`}><p className={eyebrow}>Coaching history</p><div className="mt-4 grid gap-2">{logs.coachConversations.slice(0, 3).map(item => <article key={item.id} className="rounded-2xl bg-card p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-bold">{item.prompt}</p><span className="text-[10px] font-bold text-accent">{item.coach}</span></div><p className="mt-2 line-clamp-2 text-sm leading-relaxed text-accent">{item.response}</p></article>)}</div></section>}
  </>
}
