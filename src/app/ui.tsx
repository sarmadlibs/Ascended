import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { NavLink, Outlet } from 'react-router'
import { characterBackgroundFor } from '../characters'
import { useAppState } from './AppState'

export type IconName = 'arrow' | 'book' | 'calendar' | 'check' | 'close' | 'home' | 'logout' | 'mark' | 'play' | 'settings' | 'spark' | 'trend' | 'user'

const paths: Record<IconName, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  book: <><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H12v18H7.5A3.5 3.5 0 0 0 4 23Z"/><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H12v18h4.5A3.5 3.5 0 0 1 20 23Z"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 10h18"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M9 12h9"/></>,
  mark: <path d="m2 19 9-14 9 14M7 19l5-7 5 7m.5-11 2-3 2.5 4"/>,
  play: <path fill="currentColor" stroke="none" d="M9 5.5v13l10-6.5z"/>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1A8 8 0 0 0 15 6l-.3-2.6h-4L10.4 6A8 8 0 0 0 8 7.1l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1A8 8 0 0 0 10.4 18l.3 2.6h4L15 18a8 8 0 0 0 1.5-1.1l2.4 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z"/></>,
  spark: <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>,
  trend: <path d="M4 17 9 12l4 3 7-8m-5 0h5v5"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.7-5 3.3-7 8-7s7.3 2 8 7"/></>,
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

export function Logo({ light = false }: { light?: boolean }) {
  return <span className={`inline-flex items-center gap-2 font-wordmark text-xl font-extrabold tracking-[-.06em] ${light ? 'text-cream' : 'text-espresso'}`}><Icon name="mark" size={27} /> ascended.</span>
}

export function CharacterImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const position = /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? '' : 'relative '
  return <div className={`${position}overflow-hidden ${className}`} style={{ backgroundColor: characterBackgroundFor(src) }}><img src={src} alt={alt} className="absolute inset-0 size-full object-contain" /></div>
}

const prefersMotion = () => !document.documentElement.hasAttribute('data-reduced-motion') && window.matchMedia('(prefers-reduced-motion: no-preference)').matches

export function withViewTransition(update: () => void): Promise<void> {
  if (!('startViewTransition' in document) || !prefersMotion()) {
    update()
    return Promise.resolve()
  }
  return document.startViewTransition(() => flushSync(update)).updateCallbackDone
}

export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) return setInView(true)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setInView(true)
      observer.disconnect()
    }, { threshold })
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

export function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>()
  const [shown, setShown] = useState(() => prefersMotion() ? 0 : value)
  const latest = useRef(shown)
  useEffect(() => {
    if (!inView) return
    if (!prefersMotion()) return setShown(value)
    const origin = latest.current
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      latest.current = Math.round(origin + (value - origin) * (1 - (1 - t) ** 3))
      setShown(latest.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [duration, inView, value])
  return <span ref={ref} className="tabular-nums">{shown}</span>
}

export function FillBar({ percent, className = '' }: { percent: number; className?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0)
  return <div ref={ref} className={`h-full rounded-full transition-[width] duration-1000 ease-fluid ${className}`} style={{ width: `${inView ? percent : 0}%` }} />
}

const nav = [
  ['/app/today', 'Today', 'home'],
  ['/app/plan', 'Plan', 'calendar'],
  ['/app/workout', 'Workout', 'play'],
  ['/app/library', 'Library', 'book'],
  ['/app/progress', 'Progress', 'trend'],
  ['/app/trainee', 'Trainee', 'spark'],
  ['/app/coach', 'Coach', 'user'],
  ['/app/account', 'Account', 'settings'],
] as const

export function AppShell() {
  const { profile, logs, authStatus, saveStatus } = useAppState()
  return <div className="min-h-dvh bg-card text-ink">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[238px] flex-col bg-espresso p-5 text-cream lg:flex">
      <Logo light />
      <nav className="mt-10 grid gap-1">{nav.map(([to, label, icon]) => <NavLink key={to} to={to} viewTransition className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-bold transition-colors ${isActive ? 'bg-amber text-espresso' : 'text-cream/70 hover:bg-cream/10 hover:text-cream'}`}><Icon name={icon} size={19} />{label}</NavLink>)}</nav>
      <div className="mt-auto rounded-2xl bg-cream/8 p-4"><p className="text-xs font-bold text-amber">{profile.trainee.name} · Level {profile.trainee.stage + 1}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/10"><FillBar percent={Math.min(100, profile.trainee.xp / 5.2)} className="bg-amber" /></div><p className="mt-3 text-xs text-cream/60"><CountUp value={logs.summary.points} /> consistency points</p></div>
    </aside>
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-espresso/8 bg-card/90 px-4 backdrop-blur-xl lg:ml-[238px] lg:px-8"><div className="lg:hidden"><Logo /></div><div className="hidden items-center gap-3 lg:flex"><p className="text-sm font-bold text-accent">No more guessing. One clear next move.</p>{authStatus === 'authenticated' && <span className={`text-[10px] font-bold uppercase tracking-[.12em] ${saveStatus === 'error' ? 'text-[#a3412e]' : 'text-accent/55'}`}>{saveStatus === 'saving' ? 'Saving…' : saveStatus === 'error' ? 'Sync failed' : 'Synced'}</span>}</div><NavLink to="/app/account" className="flex items-center gap-2 rounded-full bg-cream p-1.5 pr-3 text-xs font-bold"><span className="grid size-8 place-items-center rounded-full bg-amber">{profile.name.slice(0, 1)}</span>{profile.name}</NavLink></header>
    <main className="px-4 pt-5 pb-28 sm:px-6 lg:ml-[238px] lg:px-9 lg:pt-8 lg:pb-12"><div className="mx-auto max-w-[1220px] motion-safe:animate-arrive [view-transition-name:page]"><Outlet /></div></main>
    <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-6 rounded-2xl bg-espresso p-1.5 text-cream shadow-[0_18px_50px_rgba(69,52,33,.28)] lg:hidden">{nav.slice(0, 6).map(([to, label, icon]) => <NavLink key={to} to={to} viewTransition className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-bold ${isActive ? 'bg-amber text-espresso' : 'text-cream/60'}`}><Icon name={icon} size={17}/>{label}</NavLink>)}</nav>
  </div>
}

export const eyebrow = 'text-xs font-extrabold uppercase tracking-[.14em] text-accent'
export const title = 'text-balance text-[clamp(2.6rem,7vw,5.2rem)] leading-[.98] font-medium tracking-[-.055em]'
export const card = 'rounded-[24px] bg-cream p-5 sm:p-7'
export const darkButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso px-6 text-sm font-bold text-cream transition hover:bg-accent'
