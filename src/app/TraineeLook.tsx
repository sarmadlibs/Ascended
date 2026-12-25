import { useEffect, useId, useRef, useState } from 'react'
import type { TraineeAppearance } from './models'

const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const lastLevel = levels.length
const styles = [
  { value: 'masculine', label: 'Trainee A', file: 'male' },
  { value: 'feminine', label: 'Trainee B', file: 'female' },
] as const

const colors = [
  { value: '#FFC671', label: 'Amber' },
  { value: '#C4775A', label: 'Clay' },
  { value: '#6F8C7A', label: 'Sage' },
  { value: '#8A6B9E', label: 'Plum' },
]

function positionOf(value?: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(1, Math.min(lastLevel, value)) : 4
}

function useAnimatedPosition(target: number) {
  const [position, setPosition] = useState(target)
  const current = useRef(target)
  const latest = useRef(target)
  const frame = useRef(0)
  useEffect(() => {
    latest.current = target
    if (frame.current || current.current === target) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let previous = performance.now()
    function tick(time: number) {
      const elapsed = Math.max(0, time - previous)
      previous = time
      const distance = latest.current - current.current
      current.current = preference.matches || Math.abs(distance) < 0.012
        ? latest.current
        : current.current + distance * (1 - Math.exp(-elapsed / 34))
      setPosition(current.current)
      frame.current = current.current === latest.current ? 0 : requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [target])
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0 }, [])
  return position
}

export function TraineeLook({ appearance, name, className = '', lazy = false }: { appearance: TraineeAppearance; name: string; className?: string; lazy?: boolean }) {
  const style = styles.find(item => item.value === appearance.characterStyle) ?? styles[0]
  return <Portrait key={style.file} file={style.file} position={positionOf(appearance.bodyShape)} name={name} color={appearance.color} className={className} lazy={lazy} />
}

function Portrait({ file, position: target, name, color, className, lazy }: { file: string; position: number; name: string; color: string; className: string; lazy: boolean }) {
  const position = useAnimatedPosition(target)
  const [loaded, setLoaded] = useState<number[]>([])
  const [failed, setFailed] = useState<number[]>([])
  const available = [...loaded].sort((a, b) => a - b)
  const lower = available.filter(level => level <= position).at(-1) ?? available[0]
  const upper = lower === undefined || lower >= position ? undefined : available.find(level => level > position)
  const blend = upper === undefined || lower === undefined ? 0 : (position - lower) / (upper - lower)

  return <div className={className}>
    <div role="img" aria-label={`${name.trim() || 'Your trainee'} appearance preview`} className="relative aspect-[4/5] w-full">
      <div className="absolute inset-0">
        <div aria-hidden="true" className="absolute top-[92.8%] left-1/2 h-[6.5%] w-[63%] -translate-x-1/2 -translate-y-[30%] rounded-[50%] shadow-[0_5px_12px_#57382126,inset_0_-1px_2px_#57382133]" style={{ backgroundColor: `color-mix(in srgb, ${color || '#ffc671'} 46%, #a68668)` }}>
          <div className="absolute inset-x-0 top-0 h-[74%] rounded-[50%] border border-white/50 bg-linear-to-b from-[#eddbc3] to-[#dbc1a2]" />
          <div className="absolute top-[23%] left-[18%] h-[25%] w-[64%] rounded-[50%] bg-[#6f4a2b]/25 blur-[2px]" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 isolate">
          {levels.map(level => <img key={level} src={`/images/trainee/looks/${file}-L${level}.webp`} width={768} height={960} alt=""
            loading={lazy ? 'lazy' : 'eager'} fetchPriority={!lazy && level === Math.round(target) ? 'high' : 'auto'} decoding="async"
            onLoad={() => setLoaded(previous => [...previous, level])} onError={() => setFailed(previous => [...previous, level])}
            className="pointer-events-none absolute inset-0 size-full select-none object-contain [mix-blend-mode:plus-lighter]"
            style={{ opacity: level === lower ? 1 - blend : level === upper ? blend : 0 }}
          />)}
        </div>
      </div>
      {loaded.length === 0 && <span className="absolute inset-0 grid place-items-center p-6 text-center text-sm font-semibold text-espresso">{failed.length === levels.length ? 'Preview unavailable. You can still choose an appearance.' : 'Getting your trainee ready…'}</span>}
    </div>
  </div>
}

export function TraineeLookControls({ appearance, onChange }: { appearance: TraineeAppearance; onChange: (patch: Partial<TraineeAppearance>) => void }) {
  const rangeId = useId()
  const position = positionOf(appearance.bodyShape)
  const adjust = (delta: number) => onChange({ bodyShape: positionOf(Math.round((position + delta) * 100) / 100) })
  const control = 'inline-grid size-11 shrink-0 place-items-center rounded-full border border-espresso/15 bg-cream text-xl font-semibold text-espresso hover:border-accent disabled:opacity-50'
  return <div className="grid min-w-0 gap-5">
    <div>
      <label htmlFor={rangeId} className="text-base font-bold text-espresso">Adjust body shape</label>
      <div className="mt-1 flex items-center gap-2 sm:gap-3">
        <button type="button" aria-label="Move toward a fuller shape" disabled={position <= 1} className={control} onClick={() => adjust(-1)}>−</button>
        <input id={rangeId} type="range" min={1} max={lastLevel} step={0.05} value={position} onChange={event => onChange({ bodyShape: event.currentTarget.valueAsNumber })}
          aria-valuetext={position === 1 ? 'Fuller shape' : position === lastLevel ? 'Slimmer shape' : `Position ${position} of ${lastLevel} on the appearance slider`}
          aria-describedby={`${rangeId}-help`}
          style={{ backgroundImage: `linear-gradient(to right, #754b3d ${(position - 1) / (lastLevel - 1) * 100}%, #d8c9b8 ${(position - 1) / (lastLevel - 1) * 100}%)` }}
          className="h-11 w-full min-w-0 cursor-grab appearance-none rounded-lg bg-[length:100%_8px] bg-center bg-no-repeat active:cursor-grabbing [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-espresso [&::-moz-range-thumb]:bg-amber [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-espresso [&::-webkit-slider-thumb]:bg-amber" />
        <button type="button" aria-label="Move toward a slimmer shape" disabled={position >= lastLevel} className={control} onClick={() => adjust(1)}>+</button>
      </div>
      <div aria-hidden="true" className="flex justify-between gap-2 text-sm font-semibold text-accent"><span>Fuller</span><span>Slimmer</span></div>
      <p id={`${rangeId}-help`} className="mt-2 text-sm leading-relaxed text-accent">Drag to find a look you like. Your choice doesn’t affect workout progress.</p>
    </div>
    <fieldset>
      <legend className="text-sm font-bold text-espresso">Character style</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">{styles.map(style => <button key={style.value} type="button" aria-pressed={appearance.characterStyle === style.value} onClick={() => onChange({ characterStyle: style.value })} className={`min-h-11 rounded-full border px-3 text-sm font-bold ${appearance.characterStyle === style.value ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-cream text-espresso hover:border-accent'}`}>{style.label}</button>)}</div>
    </fieldset>
    <fieldset>
      <legend className="text-sm font-bold text-espresso">Pedestal accent</legend>
      <div className="mt-2 flex flex-wrap gap-2">{colors.map(color => <button type="button" key={color.value} aria-label={color.label} aria-pressed={appearance.color === color.value} onClick={() => onChange({ color: color.value })} className={`grid size-11 place-items-center rounded-full border border-espresso/15 bg-cream ${appearance.color === color.value ? 'ring-2 ring-espresso' : ''}`}><span className="size-7 rounded-full" style={{ backgroundColor: color.value }} /></button>)}</div>
    </fieldset>
  </div>
}
