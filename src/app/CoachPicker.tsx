import { primaryCoaches, type CoachTone } from '../characters'
import { CharacterImage, Icon } from './ui'

const specialties: Record<string, string> = {
  Marcus: 'Build strength',
  Maya: 'Learn good form',
  Owen: 'Find a routine',
  Leo: 'Start from scratch',
  June: 'Move more comfortably',
  Frank: 'Keep it simple',
}

export const coachingVoices: Record<CoachTone, { label: string; detail: string; sample: string }> = {
  Supportive: { label: 'Encourage me', detail: 'Calm, reassuring guidance', sample: 'Start with the version that feels manageable. One good round is enough to get going.' },
  Technical: { label: 'Explain the why', detail: 'Clear steps and the reason behind them', sample: 'Move slowly on the way down. That gives you time to stay balanced and notice how the movement feels.' },
  Direct: { label: 'Give me the steps', detail: 'Brief, clear instructions', sample: 'Start light. Do eight slow reps. Rest, then see if you’re ready for another round.' },
}

export function CoachRoster({ name, onChoose }: { name: string; onChoose: (coach: typeof primaryCoaches[number], index: number) => void }) {
  return <div role="group" aria-label="Choose your coach" className="grid grid-cols-2 gap-2">
    {primaryCoaches.map((item, index) => {
      const selected = item.name === name
      return <button key={item.name} type="button" aria-pressed={selected} onClick={() => onChoose(item, index)} className={`flex min-h-[70px] min-w-0 items-center gap-2 rounded-2xl border p-2 text-left transition-colors sm:gap-3 ${selected ? 'border-accent bg-[#f7e9d4]' : 'border-espresso/12 bg-cream hover:border-accent'}`}>
        <CharacterImage src={item.image} alt="" className="size-10 shrink-0 rounded-xl sm:size-12" />
        <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.name}</span><span className="block text-sm leading-tight text-accent">{specialties[item.name]}</span></span>
        {selected && <span className="hidden shrink-0 rounded-full bg-espresso p-1 text-cream min-[440px]:block"><Icon name="check" size={13} /></span>}
      </button>
    })}
  </div>
}

export function CoachingVoicePicker({ tone, onChoose, showSample = true }: { tone: CoachTone; onChoose: (tone: CoachTone) => void; showSample?: boolean }) {
  const keys = Object.keys(coachingVoices) as CoachTone[]
  return <fieldset className="min-w-0">
    <legend className="text-base font-bold">How should your coach talk to you?</legend>
    <div className="mt-2 flex flex-wrap gap-2">{keys.map(key => <button key={key} type="button" aria-pressed={tone === key} onClick={() => onChoose(key)} className={`min-h-11 rounded-full border px-3.5 text-sm font-bold transition-colors ${tone === key ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-cream text-espresso hover:border-accent'}`}>{coachingVoices[key].label}</button>)}</div>
    {showSample && <div aria-live="polite" className="mt-3 rounded-xl border-l-2 border-accent bg-card px-4 py-3"><p className="text-sm font-bold text-accent">{coachingVoices[tone].detail}</p><p className="mt-1 text-sm leading-relaxed">“{coachingVoices[tone].sample}”</p></div>}
  </fieldset>
}

export function CoachPicker({ name, tone, onChoose, onTone }: { name: string; tone: CoachTone; onChoose: (coach: typeof primaryCoaches[number], index: number) => void; onTone: (tone: CoachTone) => void }) {
  const current = primaryCoaches.find(item => item.name === name) ?? primaryCoaches[0]
  return <div className="grid gap-4 sm:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
    <div className="overflow-hidden rounded-[24px] border border-espresso/10 bg-cream">
      <CharacterImage key={current.name} src={current.image} alt={current.name} className="h-44 sm:h-60" />
      <div className="p-4"><p className="text-sm font-bold text-accent">{specialties[current.name]}</p><h2 className="mt-1 text-3xl font-medium tracking-tight">{current.name}</h2><p className="mt-2 text-sm leading-relaxed text-accent">{current.name === 'June' ? 'Make room for gentle movement and everyday mobility.' : current.description}</p></div>
    </div>
    <div className="grid content-start gap-5"><CoachRoster name={name} onChoose={onChoose} /><CoachingVoicePicker tone={tone} onChoose={onTone} /></div>
  </div>
}
