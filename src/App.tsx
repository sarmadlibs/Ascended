import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import ProductDemo from './ProductDemo'
import { characterBackgroundFor, primaryCoaches, specialists, type CoachTone } from './characters'
import TraineeCharacter from './TraineeCharacter'

const glyphs: Record<string, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  left: <path d="m15 5-7 7 7 7"/>,
  right: <path d="m9 5 7 7-7 7"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  play: <path fill="currentColor" stroke="none" d="M9 5.5v13l10-6.5z"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  spark: <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>,
  mark: <polygon fill="currentColor" stroke="none" points="0.82,17.74 7.16,10.00 9.20,12.10 13.01,6.26 17.15,11.47 18.78,10.22 23.20,16.65 21.32,16.65 18.85,13.98 17.33,14.41 14.32,10.97 11.17,15.09 12.94,16.90 11.51,17.58 7.23,13.73 3.74,16.97"/>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></>,
  external: <path d="M6 18 18 6M8 6h10v10"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  replay: <><path d="M4 11a8 8 0 1 1 1.4 6M4 5v6h6"/></>,
}

function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{glyphs[name]}</svg>
}

const images = {
  lineup: { src: '/images/coaches/team-lineup-transparent.webp', alt: 'The Ascended team together', fit: 'contain' },
  deadlift: { src: '/images/coaches/marcus-deadlift.webp', alt: 'Marcus demonstrating a barbell deadlift', fit: 'contain' },
  curl: { src: '/images/coaches/maya-curls.webp', alt: 'Maya demonstrating dumbbell curls', fit: 'contain' },
  squat: { src: '/images/coaches/leo-squat.webp', alt: 'Leo demonstrating a goblet squat', fit: 'contain' },
  carry: { src: '/images/coaches/marcus-carry.webp', alt: 'Marcus demonstrating a farmer carry', fit: 'contain' },
  press: { src: '/images/coaches/frank-press.webp', alt: 'Frank demonstrating a seated dumbbell press', fit: 'contain' },
  phone: { src: '/images/coaches/leo-phone.webp', alt: 'Leo checking today’s Ascended workout', fit: 'contain' },
  band: { src: '/images/coaches/maya-band.webp', alt: 'Maya warming up with a resistance band', fit: 'contain' },
  progress: { src: '/images/coaches/owen-measure.webp', alt: 'Owen celebrating progress beyond the scale', fit: 'contain' },
  science: { src: '/images/coaches/iris-anatomy.webp', alt: 'Iris explaining how the body moves', fit: 'contain' },
  recovery: { src: '/images/coaches/frank-roll.webp', alt: 'Frank demonstrating recovery with a foam roller', fit: 'contain' },
  run: { src: '/images/coaches/maya-run.webp', alt: 'Maya running with confidence', fit: 'contain' },
  june: { src: '/images/coaches/june-wall-slide.webp', alt: 'June demonstrating wall slides from two arm positions', fit: 'contain' },
} as const

const objectFit = {
  cover: 'object-cover',
  contain: 'object-contain',
} as const

function Photo({ name, className = '', eager = false }: { name: keyof typeof images; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const image = images[name]
  return <div className={`relative overflow-hidden text-espresso ${className}`} style={{ backgroundColor: characterBackgroundFor(image.src) }}>
    {failed
      ? <span role="img" aria-label={image.alt} className="absolute inset-0 grid place-items-center overflow-hidden text-center text-sm">Character unavailable</span>
      : <img src={image.src} alt={image.alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className={`absolute inset-0 size-full ${objectFit[image.fit]}`} style={{ backgroundColor: characterBackgroundFor(image.src) }} />}
  </div>
}

function CharacterArt({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" className={`size-full object-contain ${className}`} style={{ backgroundColor: characterBackgroundFor(src) }} />
}

const demos = [
  { title: 'Barbell deadlift', category: 'Lower body', image: 'deadlift', coach: 'Marcus', cue: 'Start with the bar over the middle of your feet. Push the floor away and keep the bar close as you stand.' },
  { title: 'Dumbbell curl', category: 'Upper body', image: 'curl', coach: 'Maya', cue: 'Keep your elbows near your sides. Curl without swinging, then lower each dumbbell slowly.' },
  { title: 'Goblet squat', category: 'Lower body', image: 'squat', coach: 'Leo', cue: 'Hold a dumbbell close to your chest. Sit down between your hips, then drive through your feet to stand.' },
  { title: 'Farmer carry', category: 'Full body', image: 'carry', coach: 'Marcus', cue: 'Hold a weight at each side. Stand tall and take short, controlled steps without leaning.' },
  { title: 'Seated dumbbell press', category: 'Upper body', image: 'press', coach: 'Frank', cue: 'Sit tall against the bench. Press the dumbbells overhead, then lower them with control.' },
  { title: 'Wall slide', category: 'Mobility', image: 'june', coach: 'June', cue: 'Stand tall with your back near a wall. Slide your arms up slowly, keeping your ribs down and shoulders relaxed.' },
] as const

const steps = [
  { image: 'phone', title: 'Tell us what you’ve got.', copy: 'Your goal, your equipment, and the time you actually have.' },
  { image: 'science', title: 'Get a workout that fits.', copy: 'Every move comes with sets, reps, and plain-English instructions.' },
  { image: 'progress', title: 'Log it. Then go again.', copy: 'Tell your coach how it went. Your next workout adjusts from there.' },
] as const

const shortcuts = [
  { label: 'Sample workout', href: '#sample-workout', image: 'deadlift' },
  { label: 'Exercise guides', href: '#demos', image: 'squat' },
  { label: 'Pick your coach', href: '#coach-studio', image: 'lineup' },
  { label: 'Build your trainee', href: '#trainee', image: 'progress' },
] as const

const navLinks = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Coaching', href: '#coach-studio' },
  { label: 'Guides', href: '#demos' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
] as const

const tones = ['Supportive', 'Technical', 'Direct'] as const
type Tone = CoachTone

const coachPrompts = [
  { prompt: 'It’s my first day. Where do I start?', reply: { Supportive: 'Pick a weight you can move smoothly. Your first set is practice, not a test.', Technical: 'Start with a light warm-up set. Keep the same tempo on every rep before adding load.', Direct: 'Start light. Make every rep look the same. Then build from there.' } },
  { prompt: 'I only have 15 minutes today.', reply: { Supportive: 'Fifteen minutes is enough to get moving. Let’s keep two exercises and leave the rest for next time.', Technical: 'Keep two exercises and do two sets of each. Skip the optional work, not the rest between sets.', Direct: 'Two exercises. Two sets each. Skip the extras and get it done.' } },
] as const

const experienceSlides = [
  {
    eyebrow: '08:10 · Before work',
    title: 'One clear next move.',
    copy: 'Open Ascended and see the session that fits your time, equipment, and week. No program hunting.',
    stat: '35 min',
    statLabel: 'Full body strength',
    image: 'phone',
  },
  {
    eyebrow: '08:12 · Plans changed',
    title: 'Short on time still counts.',
    copy: 'Tell your coach you have 15 minutes. Ascended keeps the important work and removes the rest.',
    stat: '2 moves',
    statLabel: 'Nothing optional',
    image: 'band',
  },
  {
    eyebrow: '08:28 · Session logged',
    title: 'Your next workout learns.',
    copy: 'Log what you finished and how it felt. Your next recommendation reflects what actually happened.',
    stat: '+40',
    statLabel: 'Consistency points',
    image: 'carry',
  },
  {
    eyebrow: 'End of month',
    title: 'Progress you can see.',
    copy: 'See completed sessions, consistency, and reward progress without turning training into a spreadsheet.',
    stat: '9',
    statLabel: 'Sessions completed',
    image: 'progress',
  },
] as const

const plans = [
  { name: 'Yearly', price: '$5', note: '$59.99 billed once a year', detail: 'Save $59.89 compared with 12 monthly payments.' },
  { name: 'Monthly', price: '$9.99', note: '$9.99 billed monthly', detail: 'The same coaching, without paying for a year upfront.' },
] as const

const workoutOptions = [
  { label: '35 min · Full gym', minutes: 35, equipment: 'Full gym', title: 'Full body strength', note: 'Three lifts, starting with the barbell while you’re fresh.' },
  { label: '25 min · Dumbbells', minutes: 25, equipment: 'Dumbbells', title: 'Dumbbell strength', note: 'One pair of dumbbells and two sets per move.' },
  { label: '15 min · No equipment', minutes: 15, equipment: 'Bodyweight only', title: 'Bodyweight basics', note: 'Two simple moves. No equipment or trip to the gym.' },
] as const

const questions = [
  ['Is the first week really free?', 'Yes. Build your plan and explore Ascended for seven days before your membership begins.'],
  ['Do I need a gym or lifting experience?', 'No. You can try a session with a full gym, a pair of dumbbells, or just your bodyweight. Choose “Learn the basics” for fewer sets and reps.'],
  ['What’s included in both plans?', 'Both plans are designed to include workouts tailored to your setup, plain-English exercise guides, and coaching that adjusts after you log a session.'],
  ['How do New Year rewards work?', 'Completed sessions build loyalty progress. Eligible members can also enter the New Year community draw without making a purchase. Prize eligibility and entry details are set out in the official campaign rules.'],
  ['How does billing compare?', 'Yearly is $59.99 billed once a year, equivalent to about $5 a month. Monthly is $9.99 billed each month.'],
] as const

function exercisesFor(equipment: string, minutes: number) {
  const exercises = equipment === 'Bodyweight only' ? ['Chair squat', 'Incline push-up', 'Glute bridge'] : equipment === 'Dumbbells' ? ['Dumbbell Romanian deadlift', 'Dumbbell row', 'Goblet squat'] : demos.slice(0, 3).map(demo => demo.title)
  return minutes <= 15 ? exercises.slice(0, 2) : exercises
}

type Plan = typeof plans[number]['name']
type Overlay = { type: 'start'; plan?: Plan } | { type: 'demo'; index: number }

const wrap = 'mx-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12'
const headerWrap = 'mx-auto w-full max-w-[1280px] px-4 sm:px-10 lg:px-12'
const pill = 'group inline-flex min-h-[52px] items-center justify-center gap-4 rounded-full px-6 py-3 text-center text-sm font-semibold transition-[background-color,scale] duration-300 ease-fluid motion-safe:active:scale-[0.97]'
const dark = `${pill} bg-espresso text-white hover:bg-accent`
const amber = `${pill} bg-amber text-espresso hover:bg-[#ffda9e]`
const eyebrow = 'flex items-center gap-2 text-sm font-semibold tracking-[-0.015em]'
const heading = 'text-balance text-[clamp(2.65rem,5.6vw,5.2rem)] font-medium leading-[1.06] tracking-[-0.04em]'
const lightGlass = 'bg-cream/90 backdrop-blur-xl'
const darkGlass = 'bg-[#261a11]/85 text-white backdrop-blur-xl'
const coachGlass = 'border border-cream/15 bg-[#261a11]/72 text-white shadow-[0_18px_46px_rgba(0,0,0,.18)] backdrop-blur-xl'
const instagramUrl = 'https://www.instagram.com/muscleandhealth/'

function Wordmark() {
  return <a href="#top" aria-label="Ascended home" className="inline-flex min-h-11 items-center gap-2 font-wordmark text-[23px] font-extrabold leading-none tracking-[-0.085em] min-[420px]:text-[27px]"><Icon name="mark" size={33} className="size-[27px] min-[420px]:size-[33px]" />ascended</a>
}

function ExperienceCarousel({ onOpenDemo }: { onOpenDemo: () => void }) {
  const [active, setActive] = useState(0)
  const [hovering, setHovering] = useState(false)
  const [held, setHeld] = useState(false)
  const nextButton = useRef<HTMLButtonElement>(null)
  const paused = hovering || held

  useEffect(() => {
    if (paused || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const timer = window.setTimeout(() => setActive(index => (index + 1) % experienceSlides.length), 3500)
    return () => window.clearTimeout(timer)
  }, [active, paused])

  const slide = experienceSlides[active]

  return <section aria-labelledby="experience-title" className="overflow-hidden bg-[#302418] py-14 text-cream sm:py-20 lg:py-24">
    <div className={wrap} data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className={`${eyebrow} text-amber`}><Icon name="spark" size={15} /> A day with Ascended</p>
          <h2 id="experience-title" className={`${heading} mt-4 max-w-3xl`}>Training that moves with you.</h2>
        </div>
        <button type="button" onClick={onOpenDemo} className={amber}>Explore Ascended <Icon name="arrow" size={18} /></button>
      </div>

      <div className="mt-8 lg:hidden">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none]">
          {experienceSlides.map((item, index) => <button key={item.title} type="button" onClick={() => setActive(index)} className="relative min-h-[420px] basis-[86%] shrink-0 snap-center overflow-hidden rounded-2xl text-left">
            <Photo name={item.image} className="absolute! inset-0 [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-fluid" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#21170f] via-[#21170f]/35 to-transparent" />
            <div className={`${darkGlass} absolute inset-x-3 bottom-3 rounded-xl p-5`}>
              <p className="text-sm font-semibold text-amber">{item.eyebrow}</p>
              <h3 className="mt-2 text-3xl leading-tight font-medium tracking-[-0.035em]">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/80">{item.copy}</p>
              <p className="mt-5 text-3xl font-medium text-amber">{item.stat} <span className="text-sm text-cream">{item.statLabel}</span></p>
            </div>
          </button>)}
        </div>
        <p className="mt-2 text-center text-xs text-cream/60">Swipe to follow the day</p>
      </div>

      <div className="mt-9 hidden grid-cols-[0.42fr_1fr] gap-5 lg:grid" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} onFocusCapture={() => setHovering(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovering(false) }}>
        <div role="tablist" aria-label="A day with Ascended" className="grid content-stretch gap-2">
          {experienceSlides.map((item, index) => <button key={item.title} id={`experience-tab-${index}`} role="tab" aria-selected={active === index} aria-controls={`experience-panel-${index}`} type="button" onClick={() => { setActive(index); setHeld(true) }} className={`group flex min-h-24 items-center gap-4 rounded-xl p-4 text-left transition-[background-color,transform] duration-500 ease-fluid ${active === index ? 'bg-cream text-ink' : 'bg-cream/8 hover:bg-cream/12'}`}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${active === index ? 'bg-amber' : 'bg-cream/10'}`}>0{index + 1}</span>
            <span><span className={`block text-xs font-semibold ${active === index ? 'text-accent' : 'text-amber'}`}>{item.eyebrow}</span><span className="mt-1 block text-lg font-medium">{item.title}</span></span>
          </button>)}
        </div>
        <div id={`experience-panel-${active}`} role="tabpanel" aria-labelledby={`experience-tab-${active}`} onClick={() => setHeld(value => !value)} className="relative min-h-[510px] cursor-pointer overflow-hidden rounded-2xl">
          <Photo key={slide.image} name={slide.image} className="absolute! inset-0 motion-safe:animate-coach-shot" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#21170f]/90 via-transparent to-[#21170f]/15" />
          <div key={active} className={`${darkGlass} absolute right-5 bottom-5 left-5 grid gap-5 rounded-2xl p-7 motion-safe:animate-arrive xl:grid-cols-[1fr_auto] xl:items-end`}>
            <div><p className="text-sm font-semibold text-amber">{slide.eyebrow}</p><h3 className="mt-2 text-4xl font-medium tracking-[-0.04em]">{slide.title}</h3><p className="mt-3 max-w-xl text-base leading-relaxed text-cream/80">{slide.copy}</p></div>
            <div className="xl:text-right"><p className="text-5xl font-medium text-amber">{slide.stat}</p><p className="mt-1 text-sm font-semibold">{slide.statLabel}</p></div>
          </div>
          <div className="absolute top-5 right-5 flex gap-2" aria-label="Carousel controls">
            {held && <button type="button" onClick={event => { event.stopPropagation(); setHeld(false); nextButton.current?.focus() }} className="min-h-10 rounded-full bg-[#21170f]/70 px-4 text-xs font-semibold backdrop-blur-xl motion-safe:animate-arrive">Paused · click to resume</button>}
            <button ref={nextButton} type="button" onClick={event => { event.stopPropagation(); setActive(index => (index + 1) % experienceSlides.length) }} className="grid size-10 place-items-center rounded-full bg-amber text-espresso" aria-label="Next slide"><Icon name="right" size={17} /></button>
          </div>
        </div>
      </div>
    </div>
  </section>
}

export default function App() {
  const rail = useRef<HTMLDivElement>(null)
  const traineeTouchStart = useRef<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const workoutTitle = useRef<HTMLHeadingElement>(null)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [goal, setGoal] = useState('Build strength')
  const [equipment, setEquipment] = useState('Full gym')
  const [minutes, setMinutes] = useState(35)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [workout, setWorkout] = useState(false)
  const [done, setDone] = useState<number[]>([])
  const [coachIndex, setCoachIndex] = useState(0)
  const [tone, setTone] = useState<Tone>('Supportive')
  const [promptIndex, setPromptIndex] = useState(0)
  const [take, setTake] = useState(0)
  const [characterDraft, setCharacterDraft] = useState('')
  const [customCharacter, setCustomCharacter] = useState('')
  const [productDemo, setProductDemo] = useState(false)
  const [traineeCreator, setTraineeCreator] = useState(false)
  const [traineePreviewStage, setTraineePreviewStage] = useState(0)
  const [traineePreviewStyle, setTraineePreviewStyle] = useState<'masculine' | 'feminine'>('masculine')
  const [railPosition, setRailPosition] = useState({ start: true, end: false, progress: 0 })
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const preview = workoutOptions[previewIndex]
  const moves = exercisesFor(equipment, minutes)
  const reps = goal === 'Build strength' ? [8, 10, 12] : goal === 'Learn the basics' ? [5, 6, 8] : [6, 8, 10]
  const sets = goal === 'Build strength' && minutes >= 35 ? 3 : 2
  const coach = primaryCoaches[coachIndex]
  const coachName = customCharacter || coach.name
  const dialogue = coachPrompts[promptIndex]

  useEffect(() => {
    if (overlay && !dialog.current?.open) dialog.current?.showModal()
    if (!overlay && dialog.current?.open) dialog.current?.close()
  }, [overlay])

  useEffect(() => {
    if (workout) workoutTitle.current?.focus()
  }, [workout])

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.animate([{ transform: 'translateY(17px)', opacity: 0.9 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 720, easing: 'cubic-bezier(.22,1,.36,1)' })
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12 })
    document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const updateNavigation = () => {
      setScrolled(window.scrollY > 12)
      const marker = window.scrollY + window.innerHeight * 0.32
      let current = ''
      let currentTop = -1
      for (const { href } of navLinks) {
        const section = document.querySelector<HTMLElement>(href)
        if (section && section.offsetTop <= marker && section.offsetTop >= currentTop) {
          current = `#${section.id}`
          currentTop = section.offsetTop
        }
      }
      setActiveSection(current)
    }
    updateNavigation()
    window.addEventListener('scroll', updateNavigation, { passive: true })
    window.addEventListener('resize', updateNavigation)
    return () => {
      window.removeEventListener('scroll', updateNavigation)
      window.removeEventListener('resize', updateNavigation)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  function syncRail() {
    const node = rail.current
    if (!node) return
    const distance = node.scrollWidth - node.clientWidth
    const progress = distance > 0 ? Math.min(100, Math.max(0, Math.round(node.scrollLeft / distance * 100))) : 100
    setRailPosition({ start: node.scrollLeft < 4, end: node.scrollLeft >= distance - 4, progress })
  }

  useEffect(() => {
    const node = rail.current
    if (!node) return
    const observer = new ResizeObserver(syncRail)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  function moveRail(direction: number, edge = false) {
    const node = rail.current
    const card = node?.firstElementChild?.getBoundingClientRect().width ?? 260
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    if (edge) node?.scrollTo({ left: direction < 0 ? 0 : node.scrollWidth, behavior })
    else node?.scrollBy({ left: direction * (card + 16), behavior })
  }

  const launch = (plan?: Plan) => setOverlay({ type: 'start', plan })
  const showDemo = (index: number) => setOverlay({ type: 'demo', index })
  const cta = (style = dark) => <button type="button" onClick={() => launch()} className={style}>Start my free week <span className="transition-transform duration-300 ease-fluid motion-safe:group-hover:translate-x-1"><Icon name="arrow" size={18} /></span></button>

  if (productDemo) return <ProductDemo startAtTrainee={traineeCreator} onExit={() => { setProductDemo(false); setTraineeCreator(false) }} />

  return <>
    <div id="top">
      <a href="#new-year-ascent" className="flex min-h-11 w-full flex-wrap items-center justify-center gap-x-2 bg-amber px-4 py-2 text-sm font-semibold text-espresso hover:bg-[#ffda9e]">
        The New Year Ascent is open <span className="inline-flex items-center gap-1.5">Free week + member rewards <Icon name="arrow" size={15} /></span>
      </a>
    </div>
    <header className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${scrolled || menuOpen ? 'border-espresso/10 bg-cream/90 shadow-[0_12px_36px_rgba(69,52,33,.09)] backdrop-blur-xl' : 'border-transparent bg-cream'}`}>
      <div className={`${headerWrap} flex items-center justify-between gap-2 transition-[height] duration-300 ${scrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-18'}`}>
        <Wordmark />
        <nav aria-label="Primary" className="hidden items-center rounded-full border border-espresso/8 bg-card/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,.55)] lg:flex">
          {navLinks.map(item => <a key={item.href} href={item.href} aria-current={activeSection === item.href ? 'location' : undefined} className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-300 ${activeSection === item.href ? 'bg-espresso text-cream shadow-sm' : 'text-accent hover:bg-cream hover:text-espresso'}`}>{item.label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/auth" className="hidden min-h-11 items-center justify-center rounded-full bg-card px-4 text-sm font-semibold hover:bg-white xl:inline-flex">Sign in</Link>
          <Link to="/auth" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-espresso px-3 py-2.5 text-sm font-semibold text-white hover:bg-accent min-[420px]:gap-2 min-[420px]:px-3.5 sm:px-5"><span className="hidden min-[420px]:inline">Get started</span><span className="min-[420px]:hidden">Start</span><span className="hidden min-[420px]:inline-flex"><Icon name="arrow" size={16} /></span></Link>
          <button type="button" aria-expanded={menuOpen} aria-controls="primary-menu" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen(open => !open)} className="grid size-11 place-items-center rounded-full bg-card text-espresso hover:bg-amber lg:hidden"><Icon name={menuOpen ? 'close' : 'menu'} size={19} /></button>
        </div>
      </div>
      {menuOpen && <div id="primary-menu" className="border-t border-espresso/10 bg-cream/95 lg:hidden">
        <nav aria-label="Mobile primary" className={`${headerWrap} grid gap-1 py-3`}>
          {navLinks.map(item => <a key={item.href} href={item.href} aria-current={activeSection === item.href ? 'location' : undefined} onClick={() => setMenuOpen(false)} className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-semibold ${activeSection === item.href ? 'bg-espresso text-cream' : 'text-accent hover:bg-card hover:text-espresso'}`}>{item.label}<Icon name="right" size={15} /></a>)}
        </nav>
      </div>}
    </header>

    <main>
      <section aria-labelledby="hero-title" className={`${wrap} pt-4 pb-8 sm:pt-7 sm:pb-10`}>
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
        <div className="motion-safe:animate-stage-in">
          <p className={`${eyebrow} w-fit rounded-full bg-card px-3 py-1.5 text-accent`}>Your AI health and performance coach</p>
          <h1 id="hero-title" className="mt-5 text-balance text-[clamp(2.4rem,9vw,4.9rem)] font-medium leading-[1.06] tracking-[-0.046em] lg:text-[clamp(3.15rem,5.05vw,5.2rem)]">We don't assume you speak gym.</h1>
          <p className="mt-2 font-script text-[clamp(2.65rem,4.6vw,4.25rem)] font-bold leading-[1.08] text-accent">just. show. up.</p>
          <p className="mt-4 max-w-[430px] text-base leading-relaxed lg:text-lg">Training, mobility, nutrition, and recovery guidance shaped around the life and energy you actually have.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="font-semibold leading-none"><span className="text-[clamp(2.75rem,4.5vw,3.6rem)] tracking-[-0.045em]">$5</span><span className="ml-1.5 text-base">/month</span></p>
            <p className="text-sm leading-relaxed text-accent">$59.99 billed once a year<br />or $9.99 month to month</p>
          </div>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {cta(`${dark} w-full sm:w-auto`)}
            <a href="#how-it-works" className={`${pill} w-full border border-espresso/10 bg-card/80 text-espresso hover:bg-white sm:w-auto`}>See how it works <Icon name="arrow" size={17} /></a>
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-accent"><Icon name="check" size={16} /> Seven days free to find your rhythm.</p>
          <button type="button" onClick={() => setProductDemo(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-accent/40 underline-offset-4 sm:hidden">Open Ascended <Icon name="arrow" size={16} /></button>
        </div>

        <article id="sample-workout" aria-label="Example workout session" className="min-w-0 motion-safe:animate-stage-in motion-safe:[animation-delay:120ms]">
          <div className="relative">
            <div className="mb-3 flex pl-2 sm:pl-4">
              <span className="relative inline-flex rounded-full bg-[#F0EDE4] px-[18px] py-2.5 font-sans text-[13px] leading-none font-bold tracking-[1.8px] uppercase text-espresso">
                Meet your team
                <svg aria-hidden="true" viewBox="0 0 30 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="absolute top-[-16px] left-[calc(100%)] h-[32px] w-[30px] overflow-visible text-[#E79C40]">
                  <path d="M0 13L6.5 2.5" />
                  <path d="M8 19.5L19.5 11.5" />
                  <path d="M8.5 29.5L22 27" />
                </svg>
              </span>
            </div>
            <img src={images.lineup.src} alt={images.lineup.alt} loading="eager" className="block w-full object-contain" />
          </div>
          <div className="grid gap-2 px-2 sm:px-4">
            <div className={`${darkGlass} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 shadow-[0_14px_36px_rgba(69,52,33,.14)] sm:p-4`}>
              <h2 className="text-[clamp(1.25rem,2.5vw,2rem)] leading-tight font-semibold tracking-[-0.035em]">Full body strength</h2>
              <span className="flex items-center gap-1.5 text-sm font-medium"><Icon name="clock" size={15} /> 35 min</span>
            </div>
            {demos.slice(0, 3).map((demo, index) => <button type="button" key={demo.title} onClick={() => showDemo(index)} className="flex min-h-[52px] items-center gap-2 rounded-xl bg-white p-2 text-left shadow-[0_8px_24px_rgba(69,52,33,.07)] transition-colors hover:bg-card sm:gap-3">
              <Photo name={demo.image} className="size-9 shrink-0 rounded-lg max-sm:[&_span]:text-cream sm:h-10 sm:w-12" />
              <span className="min-w-0 flex-1 text-sm font-semibold sm:text-base">{demo.title}</span>
              <span className="shrink-0 text-sm font-bold text-accent">3 × {[8, 10, 12][index]}</span>
              <span className="mr-1 grid size-7 shrink-0 place-items-center rounded-full bg-card"><Icon name="play" size={15} /></span>
            </button>)}
          </div>
        </article>
        </div>
        <nav aria-label="Explore Ascended" className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-4 sm:gap-3">
          {shortcuts.map(item => <a key={item.href} href={item.href} className="group flex min-h-16 items-center justify-between gap-1.5 rounded-xl bg-card p-2.5 text-sm leading-snug font-semibold transition-[background-color,translate] duration-300 ease-fluid hover:bg-[#ece5d7] motion-safe:hover:-translate-y-1 sm:gap-2 sm:px-3 lg:px-4">
            <span>{item.label}</span>
            <span className="flex shrink-0 items-center gap-1 sm:gap-2">
              <Photo name={item.image} className="hidden size-9 rounded-lg min-[380px]:block lg:size-11" />
              <Icon name="right" size={15} />
            </span>
          </a>)}
        </nav>
      </section>

      <section id="coach-studio" aria-labelledby="studio-title" className="overflow-x-clip bg-card py-14 sm:py-20 lg:py-24">
        <div className={`${wrap} min-w-0`} data-reveal>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5 sm:mb-9">
            <div className="min-w-0">
              <p className={`${eyebrow} text-accent`}><Icon name="spark" size={16} /> Coach studio</p>
              <h2 id="studio-title" className={`${heading} mt-4`}>Make your coach yours.</h2>
            </div>
            <p className="max-w-[325px] text-base leading-relaxed text-accent">Pick a character, change the style, and try an example before you train.</p>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
            <div>
              <div className="relative isolate min-h-[330px] overflow-hidden rounded-2xl bg-[#302418] text-cream sm:min-h-[390px]">
                {customCharacter
                  ? <div key="custom" aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_65%_30%,#956445,#302418_70%)] motion-safe:animate-stage-in"><Icon name="spark" size={112} /></div>
                  : <CharacterArt key={coach.image} src={coach.image} alt={`${coach.name}, ${coach.role}`} className="absolute inset-0 -z-10 motion-safe:animate-coach-shot" />}
                <div className={`${coachGlass} absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl p-3 sm:inset-x-5 sm:bottom-5 sm:p-3.5`}>
                  <div key={coachName} className="min-w-0 motion-safe:animate-arrive">
                    <p className="text-xs font-semibold text-amber">{customCharacter ? 'Custom coach concept' : `${coach.role} · ${coach.shortRole}`}</p>
                    <p className="mt-0.5 text-2xl leading-tight font-medium wrap-anywhere sm:text-3xl">{coachName}</p>
                  </div>
                  <span className="rounded-full bg-cream/15 px-2.5 py-1 text-xs font-medium">{tone}</span>
                </div>
              </div>
              <div role="group" aria-label="Primary training coaches" className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {primaryCoaches.map((item, index) => <button type="button" key={item.name} aria-pressed={!customCharacter && index === coachIndex} onClick={() => { setCoachIndex(index); setCustomCharacter(''); setTone(item.defaultTone); setTake(0) }} style={!customCharacter && index === coachIndex ? { boxShadow: `inset 0 -4px 0 ${item.accentColor}` } : undefined} className={`group min-w-0 overflow-hidden rounded-xl text-sm font-semibold transition-[background-color,translate] duration-300 ease-fluid motion-safe:hover:-translate-y-0.5 ${!customCharacter && index === coachIndex ? 'bg-espresso text-cream' : 'bg-cream hover:bg-white'}`}>
                  <span className="block aspect-square overflow-hidden"><CharacterArt src={item.image} alt="" className="transition-transform duration-500 group-hover:scale-105" /></span>
                  <span className="block px-1 py-2">{item.name}</span>
                </button>)}
              </div>
            </div>
            <div className="min-w-0 rounded-2xl bg-cream p-5 sm:p-7">
              <p className={`${eyebrow} text-accent`}>Coaching style</p>
              <div role="group" aria-label="Coaching style" className="mt-3 flex flex-wrap gap-2">
                {tones.map(option => <button key={option} type="button" aria-pressed={option === tone} onClick={() => { setTone(option); setTake(0) }} className={`min-h-11 rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-300 ease-fluid ${option === tone ? 'bg-amber text-ink' : 'bg-card hover:bg-[#eee6d8]'}`}>{option}</button>)}
              </div>
              <div className="mt-5 rounded-xl bg-card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="coach-situation" className="text-sm font-semibold text-accent">Try a situation</label>
                  <button type="button" aria-label="Replay sample response animation" onClick={() => setTake(n => n + 1)} className="grid size-11 shrink-0 place-items-center rounded-full bg-cream transition-colors hover:bg-amber"><Icon name="replay" size={18} /></button>
                </div>
                <select id="coach-situation" value={promptIndex} onChange={event => { setPromptIndex(Number(event.target.value)); setTake(0) }} className="mt-1 min-h-11 w-full rounded-lg bg-cream px-2 text-sm font-semibold">
                  {coachPrompts.map(({ prompt }, index) => <option value={index} key={prompt}>{prompt}</option>)}
                </select>
                <div aria-live="polite" aria-atomic="true" className="mt-4">
                  <div key={`${coachName}-${tone}-${promptIndex}-${take}`} className="motion-safe:animate-arrive">
                    <p className="flex items-start gap-2 text-sm font-semibold break-words text-accent"><Icon name="spark" size={17} /><span className="min-w-0 wrap-anywhere">{coachName} · Sample response</span></p>
                    <p className="mt-2 min-h-[4.5rem] text-base leading-relaxed">{dialogue.reply[tone]}</p>
                  </div>
                </div>
              </div>
              <details className="group mt-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold marker:content-none [&::-webkit-details-marker]:hidden"><span className="transition-transform duration-300 group-open:rotate-45"><Icon name="plus" size={17} /></span> Try a custom character</summary>
                <form className="mt-2 grid gap-2 pb-2" onSubmit={event => { event.preventDefault(); const name = characterDraft.trim(); if (name) { setCustomCharacter(name); setTake(n => n + 1) } }}>
                  <label htmlFor="character-idea" className="text-sm font-semibold">Character name or idea</label>
                  <input id="character-idea" value={characterDraft} onChange={event => setCharacterDraft(event.target.value)} required maxLength={48} placeholder="e.g., a calm space captain" className="min-h-11 rounded-lg bg-card px-3 text-base" />
                  <button type="submit" disabled={!characterDraft.trim()} className={`${dark} w-fit disabled:bg-card disabled:text-accent`}>Use this character</button>
                  <p className="text-sm leading-relaxed text-accent">Give your character a name and personality, then pair them with the coaching style that keeps you moving.</p>
                </form>
              </details>
              <button type="button" onClick={() => { setWorkout(false); setDone([]); launch() }} className={`${dark} mt-3 w-full max-w-full justify-center px-4 text-center`}>Start my free week with this coach <Icon name="arrow" size={18} /></button>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {specialists.map(item => <article key={item.name} className="grid min-h-36 grid-cols-[112px_1fr] overflow-hidden rounded-2xl bg-cream sm:grid-cols-[145px_1fr]">
              <CharacterArt src={item.image} alt={`${item.name}, ${item.role}`} />
              <div className="flex flex-col justify-center p-4 sm:p-5">
                <p className="text-sm font-semibold text-accent">{item.role}</p>
                <h3 className="mt-1 text-2xl font-medium tracking-[-0.03em]">{item.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-accent">{item.description} They join your primary coach when their expertise helps.</p>
              </div>
            </article>)}
          </div>
        </div>
      </section>

      <section id="trainee" aria-labelledby="trainee-title" className="overflow-hidden bg-cream py-14 sm:py-20 lg:py-24">
        <div className={`${wrap} grid items-center gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14`} data-reveal>
          <div>
            <p className={`${eyebrow} text-accent`}><Icon name="spark" size={16} /> Your trainee</p>
            <h2 id="trainee-title" className={`${heading} mt-4`}>A little version of you that grows when you show up.</h2>
            <p className="mt-5 max-w-[440px] text-base leading-relaxed text-accent">Create a trainee after choosing your coach. Workouts, consistency, and strength milestones move you both forward—never weight, never shame.</p>
            <ul className="mt-6 grid gap-3 text-sm font-semibold">
              {['Missed weeks never remove progress', 'Visual upgrades come from training behavior', 'Personalize the name, energy, color, and photo'].map(item => <li key={item} className="flex items-center gap-3"><span className="grid size-7 place-items-center rounded-full bg-amber"><Icon name="check" size={15} /></span>{item}</li>)}
            </ul>
            <button type="button" onClick={() => setProductDemo(true)} className={`${dark} mt-7`}>Create my trainee <Icon name="arrow" size={18} /></button>
          </div>
          <div className="grid items-center gap-5 overflow-hidden rounded-2xl bg-card p-4 sm:grid-cols-[0.9fr_1.1fr] sm:p-6">
            <div className="min-w-0">
              <div className="mx-auto flex w-fit max-w-full flex-wrap justify-center rounded-2xl bg-cream p-1" role="group" aria-label="Choose trainee style">{(['masculine','feminine'] as const).map(style => <button key={style} type="button" aria-pressed={traineePreviewStyle === style} onClick={() => setTraineePreviewStyle(style)} className={`min-h-10 rounded-xl px-4 text-xs font-bold transition-all duration-300 ${traineePreviewStyle === style ? 'bg-espresso text-cream shadow-sm' : 'text-accent hover:text-espresso'}`}>{style === 'masculine' ? 'Trainee A' : 'Trainee B'}</button>)}<button type="button" onClick={() => { setTraineeCreator(true); setProductDemo(true) }} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-accent transition hover:bg-amber hover:text-espresso">Create your own <Icon name="arrow" size={14}/></button></div>
              <div className="relative mt-3 h-[380px] touch-pan-y overflow-hidden rounded-[30px] bg-[radial-gradient(circle_at_85%_12%,rgba(255,198,113,.34),transparent_38%),linear-gradient(145deg,#fffaf0_0%,#f4e8d8_55%,#ead9c4_100%)] select-none" aria-live="polite" onTouchStart={event => { traineeTouchStart.current = event.touches[0].clientX }} onTouchEnd={event => { if (traineeTouchStart.current === null) return; const distance = event.changedTouches[0].clientX - traineeTouchStart.current; if (Math.abs(distance) > 44) setTraineePreviewStage(stage => (stage + (distance < 0 ? 1 : 3)) % 4); traineeTouchStart.current = null }}>
                <div aria-hidden="true" className="absolute bottom-12 left-1/2 h-5 w-[46%] -translate-x-1/2 rounded-[50%] bg-espresso/14 blur-md" />
                <div className="absolute inset-0 flex will-change-transform transition-transform duration-800 ease-fluid motion-reduce:transition-none" style={{ transform: `translate3d(-${traineePreviewStage * 100}%, 0, 0)` }}>
                  {[0, 1, 2, 3].map(stage => <div key={`${traineePreviewStyle}-${stage}`} className="relative min-w-full"><img src={`/images/trainee/${traineePreviewStyle}-stage-${stage + 1}.png`} alt={stage === traineePreviewStage ? `Your trainee at stage ${stage + 1}` : ''} aria-hidden={stage !== traineePreviewStage} className="absolute inset-x-[14%] bottom-10 h-[84%] w-[72%] object-contain object-bottom" /></div>)}
                </div>
                <div className="pointer-events-none absolute inset-x-3 top-1/2 z-30 flex -translate-y-1/2 justify-between"><button type="button" aria-label="Previous trainee stage" onClick={() => setTraineePreviewStage(stage => (stage + 3) % 4)} className="pointer-events-auto grid size-10 place-items-center rounded-full border border-espresso/8 bg-cream/80 text-espresso shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-amber hover:shadow-md"><Icon name="left" size={17}/></button><button type="button" aria-label="Next trainee stage" onClick={() => setTraineePreviewStage(stage => (stage + 1) % 4)} className="pointer-events-auto grid size-10 place-items-center rounded-full border border-espresso/8 bg-cream/80 text-espresso shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-amber hover:shadow-md"><Icon name="right" size={17}/></button></div>
                <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/75 bg-[linear-gradient(135deg,rgba(255,255,255,.68),rgba(255,255,255,.24))] px-4 py-2.5 text-[10px] font-extrabold tracking-[.1em] text-espresso uppercase shadow-[inset_0_1px_0_rgba(255,255,255,.9),inset_0_-1px_0_rgba(255,255,255,.28),0_12px_28px_rgba(69,52,33,.16)] backdrop-blur-2xl backdrop-saturate-150"><span>Stage {traineePreviewStage + 1} of 4</span><span aria-hidden="true" className="flex gap-1">{[0,1,2,3].map(stage => <span key={stage} className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${stage === traineePreviewStage ? 'w-4 bg-espresso' : 'w-1.5 bg-espresso/20'}`} />)}</span></div>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-accent">Slide through the evolution</p>
              <h3 className="mt-2 text-3xl font-medium tracking-[-0.04em]">{['First steps', 'Building rhythm', 'Getting stronger', 'In your element'][traineePreviewStage]}</h3>
              <p className="mt-3 text-sm leading-relaxed text-accent">{['A familiar face, a starter kit, and one clear first workout.', 'A stronger stance and wrist wraps earned through consistency.', 'Training equipment appears as capability and confidence build.', 'A milestone badge marks a routine that has become part of life.'][traineePreviewStage]}</p>
              <div role="group" aria-label="Preview trainee growth stages" className="mt-5 grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map(stage => <button key={stage} type="button" aria-label={`Show stage ${stage + 1}`} aria-pressed={traineePreviewStage === stage} onClick={() => setTraineePreviewStage(stage)} className={`relative min-h-12 overflow-hidden rounded-xl text-sm font-bold transition-[background-color,transform] motion-safe:active:scale-95 ${traineePreviewStage === stage ? 'bg-espresso text-cream' : 'bg-cream hover:bg-amber'}`}><span className="relative z-10">0{stage + 1}</span>{traineePreviewStage === stage && <span aria-hidden="true" className="absolute inset-x-2 bottom-1.5 h-0.5 rounded-full bg-amber" />}</button>)}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-accent">Choose either trainee identity—the journey, rewards, and progression are exactly the same.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="membership-title" className="bg-amber py-14 sm:py-20 lg:py-24">
        <div className={wrap} data-reveal>
          <div className="grid items-end gap-5 lg:grid-cols-[1fr_0.6fr]">
            <div><p className={`${eyebrow} text-accent`}><Icon name="spark" size={15} /> Beyond the workout</p><h2 id="membership-title" className={`${heading} mt-4 max-w-4xl`}>One system for the whole person.</h2></div>
            <p className="max-w-md text-base leading-relaxed">Strength is only one part of feeling well. Ascended connects movement, food, recovery, and mindset so each recommendation supports the rest.</p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['01', 'Train intelligently', 'Strength and cardio sessions adapt to your time, energy, equipment, and experience.'],
              ['02', 'Eat with less friction', 'Practical meal structure, recovery fuel, and nutrition guidance without rigid food rules.'],
              ['03', 'Move and recover', 'Mobility, stretching, and yoga flows help you feel better between harder sessions.'],
              ['04', 'Reset your head', 'Stress check-ins, breathing prompts, and gentle routines support focus and mental recovery.'],
            ].map(([number, title, copy]) => <article key={number} className="flex min-h-56 flex-col rounded-2xl bg-cream p-5 sm:p-6"><span className="text-sm font-extrabold text-accent">{number}</span><h3 className="mt-auto text-2xl font-medium tracking-[-0.03em]">{title}</h3><p className="mt-3 text-sm leading-relaxed text-accent">{copy}</p></article>)}
          </div>
          <button type="button" onClick={() => setProductDemo(true)} className={`${dark} mt-6 w-full sm:w-auto`}>Explore the full product loop <Icon name="arrow" size={18} /></button>
        </div>
      </section>

      <div className="bg-amber">
        <section aria-labelledby="feature-title" className="cinematic relative isolate -mt-px grid min-h-[390px] translate-z-0 place-items-center overflow-hidden rounded-t-[32px] bg-[#302418] py-16 text-cream [backface-visibility:hidden] sm:min-h-[500px] lg:min-h-[560px]">
          <Photo name="lineup" className="cinematic-photo absolute! inset-[-2px]! -z-20" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(36,25,16,.63)_0%,rgba(36,25,16,.82)_56%,#302418_100%)]" />
          <div className={`${wrap} flex flex-col items-center text-center`} data-reveal>
            <p className={`${eyebrow} text-amber`}>Your first session</p>
            <h2 id="feature-title" className={`${heading} mt-4 max-w-[780px]`}>Walk in with <span className="text-amber">a plan.</span></h2>
            <p className="mt-5 max-w-[340px] text-base leading-relaxed sm:text-xl">See your lifts, sets, and reps before you even get to the gym.</p>
            {cta(`${amber} mt-6`)}
          </div>
        </section>
      </div>

      <section id="demos" aria-labelledby="demo-title" className="bg-[#302418] pt-3 pb-12 text-cream sm:pb-16 lg:pb-20">
        <div className={wrap} data-reveal>
          <p className={`${eyebrow} text-amber`}><Icon name="spark" size={14} /> The exercise library</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="demo-title" className={heading}>Know the move.</h2>
              <p className="mt-4 text-base leading-relaxed">Open any exercise for a plain-English form cue.</p>
            </div>
            <div className="flex gap-2" role="group" aria-label="Exercise carousel controls">
              {([-1, 1] as const).map(direction => {
                const atEdge = direction < 0 ? railPosition.start : railPosition.end
                return <button type="button" key={direction} aria-controls="exercise-rail" aria-label={direction < 0 ? 'Previous exercises' : 'Next exercises'} aria-disabled={atEdge} onClick={() => { if (!atEdge) moveRail(direction) }} className={`grid size-11 place-items-center rounded-full ${atEdge ? 'cursor-default bg-cream/15 text-cream' : 'bg-amber text-espresso hover:bg-[#ffda9e]'}`}><Icon name={direction < 0 ? 'left' : 'right'} size={17} /></button>
              })}
            </div>
          </div>
          <div id="exercise-rail" ref={rail} onScroll={syncRail} role="group" aria-label="Exercise carousel" tabIndex={0} onKeyDown={event => {
            if (event.target !== event.currentTarget) return
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
              event.preventDefault()
              moveRail(event.key === 'ArrowLeft' || event.key === 'Home' ? -1 : 1, event.key === 'Home' || event.key === 'End')
            }
          }} className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 [scrollbar-width:none]">
            {demos.map((demo, index) => <button type="button" key={demo.title} onClick={() => showDemo(index)} className="group relative min-w-0 basis-[77%] shrink-0 snap-start overflow-hidden rounded-2xl bg-accent text-left focus-visible:-outline-offset-4 sm:basis-[37%] lg:basis-[23%]">
              <Photo name={demo.image} className="aspect-[0.9] min-h-52 transition-transform duration-500 group-hover:scale-105" />
              <div className={`${darkGlass} absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-xl p-3 sm:inset-x-3 sm:bottom-3`}>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-[0.09em] text-amber uppercase">{demo.coach} · {demo.category}</p>
                  <h3 className="mt-1 text-[clamp(1rem,1.6vw,1.25rem)] leading-tight font-semibold tracking-[-0.025em]">{demo.title}</h3>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber text-espresso transition-colors group-hover:bg-cream sm:size-9"><Icon name="play" size={17} /></span>
              </div>
            </button>)}
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="text-sm">Explore {demos.length} exercise guides</span>
            <div aria-hidden="true" className="relative h-1.5 w-20 rounded-full bg-cream/20 sm:w-32">
              <span className="absolute top-0 h-full w-1/4 rounded-full bg-amber" style={{ transform: `translateX(${railPosition.progress * 3}%)` }} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="coach-title" className="bg-espresso py-14 text-cream sm:py-20 lg:py-24">
        <div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12`} data-reveal>
          <div>
            <p className={`${eyebrow} text-amber`}><Icon name="spark" size={14} /> Coaching, not a PDF</p>
            <h2 id="coach-title" className={`${heading} mt-4`}>Most plans stop paying attention<span className="text-amber">.</span></h2>
            <p className="mt-5 max-w-[390px] text-base leading-relaxed sm:text-lg">Ascended adjusts your next workout based on what you actually did, not what a spreadsheet said you would.</p>
            {cta(`${amber} mt-6`)}
          </div>
          <div className="relative isolate grid gap-3 overflow-hidden rounded-2xl p-3 sm:gap-4 sm:p-4">
            <Photo name="recovery" className="absolute! inset-0 -z-10" />
            {[
              ['01', 'You had 25 minutes', 'Short on time today? We’ll keep the main lifts and drop the extras.'],
              ['02', 'You hit all your reps', 'Three sets of eight, done. Next time, let’s add 5 lb.'],
            ].map(([number, label, copy]) => <article key={number} className={`${darkGlass} rounded-2xl p-4 sm:p-6`}>
              <p className={`${eyebrow} flex-wrap text-amber`}><Icon name="spark" size={14} /> Coach note {number} <span aria-hidden="true">/</span> {label}</p>
              <p className="mt-3 text-lg leading-relaxed font-medium sm:text-[1.375rem]">{copy}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="steps-title" className="py-14 sm:py-20 lg:py-24">
        <div className={wrap} data-reveal>
          <div className="sm:text-center">
            <p className={`${eyebrow} text-accent sm:justify-center`}><Icon name="spark" size={14} /> Three simple steps</p>
            <h2 id="steps-title" className={`${heading} mt-3`}>How it works.</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3">
            {steps.map((step, index) => <article key={step.title} className="overflow-hidden rounded-2xl bg-card">
              <div className="relative">
                <Photo name={step.image} className="aspect-[1.62]" />
                <span className="absolute top-3 left-3 grid size-10 place-items-center rounded-full bg-cream text-sm font-extrabold">0{index + 1}</span>
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="text-[1.55rem] leading-snug font-semibold tracking-[-0.028em]">{step.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-accent">{step.copy}</p>
              </div>
            </article>)}
          </div>
        </div>
      </section>

      <ExperienceCarousel onOpenDemo={() => setProductDemo(true)} />

      <section id="workout-preview" aria-labelledby="preview-title" className="bg-[#eee6d8] py-14 sm:py-20 lg:py-24">
        <div className={`${wrap} grid items-center gap-8 lg:grid-cols-[0.95fr_1fr] lg:gap-16`} data-reveal>
          <div>
            <p className={`${eyebrow} text-accent`}><Icon name="spark" size={16} /> Adaptive workout</p>
            <h2 id="preview-title" className={`${heading} mt-4`}>Your day changes.<br className="hidden sm:block" /> So does your plan.</h2>
            <p className="mt-5 max-w-[400px] text-base leading-relaxed text-accent">Pick the time and equipment you have today. See how the workout changes without having to rewrite it yourself.</p>
            <div role="group" aria-label="Choose an example workout setup" className="mt-6 flex flex-wrap gap-2.5">
              {workoutOptions.map((option, index) => <button key={option.label} type="button" aria-pressed={index === previewIndex} aria-controls="preview-session" onClick={() => setPreviewIndex(index)} className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 ease-fluid ${index === previewIndex ? 'bg-espresso text-cream' : 'bg-cream hover:bg-white'}`}>{option.label}</button>)}
            </div>
          </div>
          <div id="preview-session" className="rounded-2xl bg-cream p-5 sm:p-8">
            <div aria-live="polite" aria-atomic="true">
              <div key={previewIndex} className="motion-safe:animate-arrive">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={`${eyebrow} text-accent`}>Example session</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-sm font-semibold"><Icon name="clock" size={15} /> {preview.minutes} min</span>
                </div>
                <h3 className="mt-3 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">{preview.title}</h3>
                <p className="mt-2 min-h-11 text-sm leading-relaxed text-accent">{preview.note}</p>
                <ul className="mt-3 grid min-h-[142px] content-start gap-2">
                  {exercisesFor(preview.equipment, preview.minutes).map((move, index) => <li key={move} className="flex min-h-10 items-center justify-between gap-2 rounded-lg bg-card px-3 py-2 text-sm font-semibold"><span>{move}</span><span className="shrink-0 text-accent">{preview.minutes === 35 ? 3 : 2} × {[8, 10, 12][index]}</span></li>)}
                </ul>
              </div>
            </div>
            <button type="button" onClick={() => { setEquipment(preview.equipment); setMinutes(preview.minutes); setGoal('Build strength'); setWorkout(false); setDone([]); launch() }} className={`${dark} mt-4 w-full sm:w-auto`}>Use this for my free week <Icon name="arrow" size={18} /></button>
          </div>
        </div>
      </section>

      <section id="new-year-ascent" aria-labelledby="campaign-title" className="relative overflow-hidden bg-espresso py-14 text-cream sm:py-20 lg:py-24">
        <div aria-hidden="true" className="absolute -top-32 -right-24 size-96 rounded-full bg-amber/12 blur-3xl" />
        <div className={`${wrap} relative`} data-reveal>
          <div className="grid items-end gap-6 lg:grid-cols-[1fr_.7fr]">
            <div><p className={`${eyebrow} text-amber`}><Icon name="spark" size={15}/> The New Year Ascent</p><h2 id="campaign-title" className={`${heading} mt-4 max-w-4xl`}>Start simple.<br/>Build something that lasts.</h2></div>
            <p className="max-w-lg text-base leading-relaxed text-cream/65">A beginner-first four-week path that removes the guesswork, rewards returning, and never asks you to overhaul your whole life on day one.</p>
          </div>
          <div className="mt-9 grid gap-5 lg:grid-cols-[1.08fr_.92fr]">
            <div className="grid gap-2">
              {[
                ['01', 'Find your baseline', 'Choose your time, equipment, energy, and one realistic goal.'],
                ['02', 'Build the rhythm', 'Repeat a small plan and learn what consistency feels like in real life.'],
                ['03', 'Add what helps', 'Bring in mobility, nutrition, and mental resets without adding noise.'],
                ['04', 'Own your routine', 'Finish with a personal system you understand and can keep using.'],
              ].map(([number, title, copy]) => <article key={number} className="group grid min-h-24 grid-cols-[46px_1fr] items-center gap-3 rounded-2xl border border-cream/8 bg-cream/6 p-4 transition-colors hover:bg-cream/10 sm:grid-cols-[54px_190px_1fr] sm:gap-4"><span className="grid size-11 place-items-center rounded-full bg-amber text-sm font-extrabold text-espresso">{number}</span><h3 className="text-lg font-medium">{title}</h3><p className="col-start-2 text-sm leading-relaxed text-cream/55 sm:col-start-auto">{copy}</p></article>)}
            </div>
            <aside className="relative overflow-hidden rounded-[28px] bg-amber p-6 text-espresso sm:p-8">
              <div className="relative z-10"><p className={`${eyebrow} text-accent`}>Ascended loyalty</p><h3 className="mt-3 text-[clamp(2.3rem,5vw,4rem)] leading-[.95] font-medium tracking-[-.055em]">Showing up should give something back.</h3>
                <div className="mt-7 grid gap-2"><div className="rounded-2xl bg-cream/70 p-4"><p className="text-[10px] font-extrabold tracking-[.13em] text-accent uppercase">Community draw</p><p className="mt-2 text-lg font-bold">One year of gym membership</p><p className="mt-1 text-sm leading-relaxed text-accent">Eligible members will have a full year of gym membership covered.</p></div><div className="rounded-2xl bg-cream/70 p-4"><p className="text-[10px] font-extrabold tracking-[.13em] text-accent uppercase">Consistency drops</p><p className="mt-2 text-lg font-bold">Supplements and recovery rewards</p><p className="mt-1 text-sm leading-relaxed text-accent">Steady training builds loyalty progress toward useful member rewards.</p></div></div>
                <div className="mt-6 flex items-center justify-between text-xs font-bold"><span>Every completed session counts</span><span>Progress never reverses</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-espresso/15"><div className="h-full w-[64%] rounded-full bg-espresso" /></div>
                <Link to="/auth" className={`${dark} mt-6 w-full justify-center`}>Join the New Year Ascent <Icon name="arrow" size={17}/></Link>
                <p className="mt-4 text-[10px] leading-relaxed text-accent">No purchase necessary for the community draw. Open to eligible entrants. Entry periods, eligibility, prize details, and winner selection are governed by the official campaign rules.</p>
              </div>
              <div aria-hidden="true" className="absolute -right-16 -bottom-16 size-56 rounded-full bg-cream/35 blur-3xl" />
            </aside>
          </div>
        </div>
      </section>

      <section id="pricing" aria-labelledby="pricing-title" className="bg-card py-14 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-[920px] px-6 sm:px-10 lg:px-12" data-reveal>
          <div className="text-center">
            <p className={`${eyebrow} justify-center text-accent`}><Icon name="spark" size={14} /> Simple pricing</p>
            <h2 id="pricing-title" className={`${heading} mt-4`}>Your first week is free.</h2>
            <p className="mx-auto mt-4 max-w-[470px] text-base leading-relaxed text-accent">Seven days to experience your plan, coaching, recovery, nutrition, and movement guidance before your membership begins.</p>
            <ul aria-label="Included in both plans" className="mt-6 flex flex-wrap justify-center gap-2.5">
              {['Workouts tailored to your setup', 'Exercise form guides', 'Progress-based adjustments'].map(benefit => <li key={benefit} className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-sm font-medium"><Icon name="check" size={15} /> {benefit}</li>)}
            </ul>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {plans.map(plan => <article key={plan.name} className={`flex flex-col rounded-2xl p-6 sm:p-8 ${plan.name === 'Yearly' ? 'bg-amber' : 'bg-cream'}`}>
              <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                <h3 className="text-2xl font-extrabold tracking-[-0.05em]">{plan.name}</h3>
                {plan.name === 'Yearly' && <span className="rounded-full bg-espresso px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-white uppercase">Save 50%</span>}
              </div>
              <p className="mt-4 font-semibold"><span className="text-[clamp(2.9rem,6vw,4.25rem)] leading-none tracking-[-0.045em]">{plan.price}</span> /month</p>
              <p className="mt-2 text-base font-bold">{plan.note}</p>
              <p className="mt-3 mb-6 text-sm leading-relaxed">{plan.detail}</p>
              <button type="button" onClick={() => launch(plan.name)} className={`${dark} mt-auto w-full`}>Try free · {plan.name} <Icon name="arrow" size={17} /></button>
            </article>)}
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="py-14 sm:py-20 lg:py-24">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:gap-16`} data-reveal>
          <div>
            <p className={`${eyebrow} text-accent`}>Good to know</p>
            <h2 id="faq-title" className={`${heading} mt-4`}>Before you start.</h2>
          </div>
          <div className="grid gap-2.5">
            {questions.map(([question, answer]) => <details key={question} name="ascended-faq" className="group rounded-xl bg-card">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-base font-semibold marker:content-none sm:px-5 [&::-webkit-details-marker]:hidden">
                {question}<span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream transition-transform duration-300 ease-fluid group-open:rotate-45"><Icon name="plus" size={17} /></span>
              </summary>
              <p className="px-4 pb-5 text-base leading-relaxed text-accent sm:px-5 motion-safe:animate-arrive">{answer}</p>
            </details>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="social-title" className={`${wrap} pb-14 sm:pb-20`}>
        <div className="grid items-stretch overflow-hidden rounded-2xl bg-espresso text-cream sm:grid-cols-[0.85fr_1fr]" data-reveal>
          <Photo name="run" className="min-h-52 sm:min-h-80" />
          <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
            <p className={`${eyebrow} text-amber`}><Icon name="instagram" size={19} /> On Instagram</p>
            <h2 id="social-title" className="mt-4 text-balance text-[clamp(2rem,4.5vw,4rem)] leading-[1.06] font-medium tracking-[-0.04em]">More from Muscle &amp; Health.</h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed">Find us on Instagram, or send a DM if you have a question before trying Ascended.</p>
            <a href={instagramUrl} className={`${amber} mt-6`}><Icon name="instagram" size={18} /> @muscleandhealth <Icon name="external" size={16} /></a>
          </div>
        </div>
      </section>

      <section aria-labelledby="final-title" className="bg-amber py-14 sm:py-20">
        <div className={`${wrap} flex flex-col items-start gap-6 sm:items-center sm:text-center`} data-reveal>
          <h2 id="final-title" className={heading}>Your next move?<br />Show up.</h2>
          <p className="text-base">Walk in knowing exactly what to do.</p>
          {cta(`${dark} w-full sm:w-auto`)}
        </div>
      </section>
    </main>

    <footer className="bg-[#161410] py-10 text-cream sm:py-14">
      <div className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[2fr_1fr_1fr]`}>
        <div className="col-span-2 sm:col-span-1"><Wordmark /><p className="mt-2 text-sm">The AI personal trainer that speaks human.</p></div>
        <div>
          <h2 className={`${eyebrow} mb-1 text-amber`}>Explore</h2>
          <a className="flex min-h-11 items-center text-sm hover:underline" href="#how-it-works">How it works</a>
          <a className="flex min-h-11 items-center text-sm hover:underline" href="#demos">Exercise library</a>
        </div>
        <div>
          <h2 className={`${eyebrow} mb-1 text-amber`}>Ascended</h2>
          <a className="flex min-h-11 items-center text-sm hover:underline" href="#pricing">Pricing</a>
          <a className="flex min-h-11 items-center text-sm hover:underline" href="#faq">Common questions</a>
          <a className="flex min-h-11 items-center gap-2 break-all text-sm hover:underline" href={instagramUrl}><Icon name="instagram" size={17} /> @muscleandhealth</a>
        </div>
        <p className="col-span-2 text-sm sm:col-span-3">© {new Date().getFullYear()} Ascended</p>
      </div>
    </footer>

    <dialog ref={dialog} aria-labelledby="dialog-title" onClose={() => setOverlay(null)} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl bg-cream p-0 text-ink backdrop:bg-[#161410]/70 backdrop:backdrop-blur-sm motion-safe:open:animate-arrive">
      {overlay && <div className="p-5 sm:p-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className={`${eyebrow} text-accent`}><Icon name="spark" size={14} /> {overlay.type === 'demo' ? 'Exercise guide' : 'Ascended'}</p>
          <button type="button" aria-label="Close dialog" onClick={() => setOverlay(null)} className="grid size-11 shrink-0 place-items-center rounded-full bg-card hover:bg-amber"><Icon name="close" /></button>
        </div>
        {overlay.type === 'demo' && <>
          <h2 id="dialog-title" className="text-3xl font-extrabold tracking-[-0.06em]">{demos[overlay.index].title}</h2>
          <div key={overlay.index} className="motion-safe:animate-arrive">
            <Photo name={demos[overlay.index].image} className="mt-4 aspect-video rounded-2xl" />
            <p className="mt-4 text-base leading-relaxed">{demos[overlay.index].cue}</p>
          </div>
          <div className="mt-5 flex flex-wrap justify-between gap-2">
            <button type="button" className={`${pill} bg-card hover:bg-amber`} onClick={() => showDemo((overlay.index - 1 + demos.length) % demos.length)}><Icon name="left" size={17} /> Previous</button>
            <button type="button" className={dark} onClick={() => showDemo((overlay.index + 1) % demos.length)}>Next <Icon name="right" size={17} /></button>
          </div>
        </>}
        {overlay.type === 'start' && <>
          <h2 id="dialog-title" ref={workoutTitle} tabIndex={-1} className="text-3xl font-extrabold tracking-[-0.06em]">{workout ? 'Your first workout' : 'Let’s get you moving.'}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-card px-3 py-1 text-sm">
            <span className="flex min-w-0 items-center gap-2 font-semibold text-accent"><Icon name="spark" size={16} /><span className="wrap-anywhere">Coach: {coachName} · {tone}</span></span>
            <a href="#coach-studio" onClick={() => dialog.current?.close()} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2">Change coach</a>
          </div>
          {overlay.plan && <p className="mt-4 rounded-xl bg-amber px-3 py-2 text-sm font-bold">{overlay.plan} selected</p>}
          {!workout ? <form className="mt-4 grid gap-4" onSubmit={event => { event.preventDefault(); setDone([]); setWorkout(true) }}>
            <label className="grid gap-2 text-sm font-extrabold">What’s your goal?
              <select value={goal} onChange={event => setGoal(event.target.value)} className="min-h-11 rounded-xl bg-card px-3 text-base font-semibold">
                <option>Build strength</option><option>Get back into it</option><option>Learn the basics</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-extrabold">What equipment do you have?
              <select value={equipment} onChange={event => setEquipment(event.target.value)} className="min-h-11 rounded-xl bg-card px-3 text-base font-semibold">
                <option>Full gym</option><option>Dumbbells</option><option>Bodyweight only</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-extrabold">How much time do you have?
              <select value={minutes} onChange={event => setMinutes(Number(event.target.value))} className="min-h-11 rounded-xl bg-card px-3 text-base font-semibold">
                <option value={15}>15 minutes</option><option value={25}>25 minutes</option><option value={35}>35 minutes</option>
              </select>
            </label>
            <button className={dark} type="submit">Show my workout <Icon name="arrow" size={18} /></button>
            <p className="text-sm text-accent">A focused first session built around your goal, equipment, and available time.</p>
          </form> : <>
            <p className="mt-3 text-sm text-accent" aria-live="polite">{minutes} min · {done.length === moves.length ? 'Workout complete. Nice work.' : `${done.length} of ${moves.length} exercises complete`}</p>
            <div className="mt-4 grid gap-2">
              {moves.map((move, index) => <button key={move} type="button" aria-pressed={done.includes(index)} onClick={() => setDone(previous => previous.includes(index) ? previous.filter(item => item !== index) : [...previous, index])} className={`flex min-h-[52px] items-center gap-3 rounded-xl p-3 text-left text-sm font-extrabold ${done.includes(index) ? 'bg-amber' : 'bg-card'}`}><span className="flex-1">{move}</span><span className="shrink-0">{sets} × {reps[index]}</span><span className="grid size-6 shrink-0 place-items-center rounded-full bg-cream">{done.includes(index) && <Icon name="check" size={15} />}</span></button>)}
            </div>
            {done.length === moves.length && <p className="mt-4 rounded-xl bg-card p-4 text-sm leading-relaxed motion-safe:animate-arrive" role="status"><strong className="wrap-anywhere">{coachName}:</strong> {tone === 'Supportive' ? 'You showed up and finished. Take a breather and give yourself credit.' : tone === 'Technical' ? 'Session logged. Before adding weight, check that your last reps were as controlled as your first.' : 'All moves done. Keep the same weight next time if your reps got sloppy.'}</p>}
            <button type="button" onClick={() => { setWorkout(false); workoutTitle.current?.focus() }} className={`${pill} mt-4 bg-card hover:bg-amber`}>Change workout setup</button>
          </>}
        </>}
      </div>}
    </dialog>
  </>
}
