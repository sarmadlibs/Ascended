import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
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
  mark: <polygon fill="currentColor" stroke="none" points="0.82,17.74 7.16,10.00 9.20,12.10 13.01,6.26 17.15,11.47 18.78,10.22 23.20,16.65 21.32,16.65 18.85,13.98 17.33,14.41 14.32,10.97 11.17,15.09 12.94,16.90 11.51,17.58 7.23,13.73 3.74,16.97"/>,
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
  return <span className={`inline-flex items-center gap-2 font-wordmark text-xl font-extrabold tracking-[-.06em] ${light ? 'text-cream' : 'text-espresso'}`}><Icon name="mark" size={27} /> ascended</span>
}

export function CharacterImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState('')
  const position = /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? '' : 'relative '
  return <div className={`${position}overflow-hidden ${className}`} style={{ backgroundColor: characterBackgroundFor(src) }}>{!src || failed === src ? <span className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-2 text-center text-sm text-espresso" role={alt ? 'img' : undefined} aria-label={alt || undefined}><Icon name="mark" size={28} /></span> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} className="absolute inset-0 size-full object-contain" />}</div>
}

const nav = [
  ['/app/today', 'Today', 'home'],
  ['/app/plan', 'Plan', 'calendar'],
  ['/app/library', 'Guides', 'book'],
  ['/app/progress', 'Progress', 'trend'],
  ['/app/coach', 'Coach', 'user'],
] as const

export function AppShell() {
  const { profile, authStatus, saveStatus, retrySave } = useAppState()
  const { pathname } = useLocation()
  const content = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    content.current?.focus({ preventScroll: true })
  }, [pathname])
  return <div data-reduce-motion={profile.settings.reducedMotion} className="min-h-dvh bg-card text-ink">
    <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-cream focus:p-3">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-espresso/10 bg-cream/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-8">
        <Link to="/app/today" aria-label="Ascended home" className="inline-flex min-h-11 items-center"><Logo /></Link>
        <nav aria-label="Main navigation" className="hidden gap-1 lg:flex">{nav.map(([to, label, icon]) => <NavLink key={to} to={to} className={({ isActive }) => `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold ${isActive ? 'bg-amber' : 'hover:bg-card'}`}><Icon name={icon} size={17} />{label}</NavLink>)}</nav>
        <NavLink to="/app/account" aria-label="Account and billing" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-espresso/12 px-3 text-sm font-bold hover:bg-card"><Icon name="settings" size={17} /><span>Account</span></NavLink>
      </div>
      <nav aria-label="Member tools" className="border-t border-espresso/8"><div className="mx-auto flex min-h-11 max-w-[1320px] flex-wrap items-center gap-x-3 px-4 sm:gap-x-6 sm:px-8">{[
        ['/app/coach?topic=food', 'Marco'],
        ['/app/coach?topic=science', 'Iris'],
        ['/app/trainee', 'Trainee'],
        ['/app/rewards', 'Rewards'],
        ['/app/store', 'Store'],
      ].map(([to, label]) => <Link key={to} to={to} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">{label}</Link>)}</div></nav>
    </header>
    <main ref={content} tabIndex={-1} id="workspace-content" className="mx-auto max-w-[1320px] px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] focus:outline-none sm:px-8 lg:pt-10 lg:pb-14">
      {authStatus === 'guest' && <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-cream px-4 text-sm"><p className="py-2">You’re exploring a preview. Changes won’t be saved after you leave.</p><Link className="inline-flex min-h-11 items-center font-bold underline" to="/auth">Sign in to save</Link></div>}
      {authStatus === 'authenticated' && saveStatus === 'saving' && <p role="status" className="mb-3 text-sm text-accent">Saving your changes…</p>}
      {saveStatus === 'error' && <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-accent/20 bg-cream p-4 text-sm"><p>Your changes are still here, but couldn’t sync.</p><button type="button" onClick={retrySave} className={secondaryButton}>Try saving again</button></div>}
      <div key={pathname} className="motion-safe:animate-arrive"><Outlet /></div>
    </main>
    <nav aria-label="Main navigation" className="fixed inset-x-2 bottom-[max(.5rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 rounded-2xl border border-espresso/12 bg-cream p-1 shadow-[0_10px_30px_rgba(69,52,33,.18)] lg:hidden">{nav.map(([to, label, icon]) => <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-13 flex-col items-center justify-center gap-1 rounded-xl text-sm font-bold ${isActive || (to === '/app/plan' && pathname === '/app/workout') ? 'bg-amber text-espresso' : 'text-espresso'}`}><Icon name={icon} size={17}/>{label}</NavLink>)}</nav>
  </div>
}

export const eyebrow = 'text-sm font-bold uppercase tracking-[.12em] text-accent'
export const title = 'text-balance text-[clamp(2.35rem,6.6vw,4.6rem)] leading-[1.02] font-medium tracking-[-.055em]'
export const card = 'rounded-[24px] border border-espresso/10 bg-cream p-5 sm:p-7'
export const darkButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso px-5 text-center text-sm font-bold text-cream transition-colors hover:bg-accent disabled:opacity-60'
export const secondaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-espresso/15 bg-cream px-5 text-center text-sm font-bold text-espresso transition-colors hover:bg-card disabled:opacity-60'
export function PageHeading({ label, heading, description, action }: { label: string; heading: string; description: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className={eyebrow}>{label}</p><h1 className={`mt-2 ${title}`}>{heading}</h1><p className="mt-3 max-w-2xl text-base leading-relaxed text-accent">{description}</p></div>{action}</div>
}
