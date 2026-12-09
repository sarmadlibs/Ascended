import { useId } from 'react'

type TraineeCharacterProps = {
  name: string
  photo: string
  color: string
  stage: number
  className?: string
  variant?: 'avatar' | 'full'
}

export default function TraineeCharacter({ name, photo, color, stage, className = '', variant = 'avatar' }: TraineeCharacterProps) {
  const clipId = useId().replace(/:/g, '')
  const initials = (name || 'You').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

  if (variant === 'avatar') {
    return <div className={`relative shrink-0 ${className}`} aria-label={`${name || 'Your trainee'}, progression stage ${stage + 1}`}>
      <div className={`absolute inset-0 rounded-[32%] transition-transform duration-700 ease-fluid ${stage >= 2 ? 'rotate-6 scale-105' : stage === 1 ? 'rotate-3' : ''}`} style={{ backgroundColor: color, opacity: 0.38 }} />
      <div className="absolute inset-[7%] overflow-hidden rounded-[30%] border-4 border-cream bg-espresso shadow-[0_16px_36px_rgba(69,52,33,.18)]">
        {photo
          ? <img src={photo} alt="" className={`size-full object-cover transition-transform duration-700 ${stage >= 3 ? 'scale-110' : stage >= 1 ? 'scale-105' : ''}`} />
          : <div className="grid size-full place-items-center" style={{ background: `radial-gradient(circle at 50% 35%, ${color}, #453421 72%)` }}><span className="font-wordmark text-[clamp(1.4rem,5vw,3.2rem)] font-extrabold text-cream">{initials}</span></div>}
      </div>
      <span className="absolute -right-1 -bottom-1 grid size-[34%] min-h-9 min-w-9 place-items-center rounded-full border-4 border-cream bg-amber text-[10px] font-extrabold text-espresso">LVL {stage + 1}</span>
    </div>
  }

  const shoulder = 45 + stage * 5
  const limb = 15 + stage * 1.6
  return <div className={`relative overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_50%_25%,#fff8ef_0%,#f5dfcd_62%,#edcfb4_100%)] ${className}`} aria-label={`${name || 'Your trainee'}, full character at progression stage ${stage + 1}`}>
    <svg viewBox="0 0 240 320" role="img" className="size-full overflow-visible">
      <defs><clipPath id={clipId}><circle cx="120" cy="70" r="34" /></clipPath></defs>
      <ellipse cx="120" cy="296" rx={58 + stage * 4} ry="10" fill="#8b6045" opacity=".14" />
      <g className="transition-all duration-700 ease-fluid">
        <path d={`M${120 - shoulder} 138 Q120 ${106 - stage * 2} ${120 + shoulder} 138 L${158 + stage * 3} 222 Q120 ${239 - stage * 2} ${82 - stage * 3} 222Z`} fill={color} />
        <path d="M104 125 120 145 136 125" fill="none" stroke="#fff6e8" strokeWidth="5" strokeLinecap="round" />
        <path d="m111 143 9-12 9 12m-4-5 6-8" fill="none" stroke="#453421" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${120 - shoulder + 5} 143 Q${63 - stage * 3} 181 ${74 - stage * 4} 222`} fill="none" stroke="#d88952" strokeWidth={limb} strokeLinecap="round" />
        <path d={`M${120 + shoulder - 5} 143 Q${177 + stage * 3} 181 ${166 + stage * 4} 222`} fill="none" stroke="#d88952" strokeWidth={limb} strokeLinecap="round" />
        <path d={`M101 217 Q${94 - stage * 2} 252 91 283`} fill="none" stroke="#443320" strokeWidth={20 + stage * 1.4} strokeLinecap="round" />
        <path d={`M139 217 Q${146 + stage * 2} 252 149 283`} fill="none" stroke="#443320" strokeWidth={20 + stage * 1.4} strokeLinecap="round" />
        <path d="M72 286h38M130 286h38" stroke="#fff8ef" strokeWidth="14" strokeLinecap="round" />
        {stage >= 1 && <><path d="M69 207h17M154 207h17" stroke="#754b3d" strokeWidth="8" strokeLinecap="round" /><circle cx="120" cy="178" r="29" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="2" /></>}
        {stage >= 2 && <><g fill="#453421"><rect x="45" y="213" width="43" height="11" rx="5" /><circle cx="47" cy="218.5" r="12" /><circle cx="86" cy="218.5" r="12" /><rect x="152" y="213" width="43" height="11" rx="5" /><circle cx="154" cy="218.5" r="12" /><circle cx="193" cy="218.5" r="12" /></g><path d="M91 162q29-24 58 0" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="5" strokeLinecap="round" /></>}
        {stage >= 3 && <><circle cx="146" cy="151" r="12" fill="#ffc671" /><path d="m140 151 4 4 8-9" fill="none" stroke="#453421" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M54 73h20M64 63v20M176 83h16M184 75v16" stroke="#ffc671" strokeWidth="4" strokeLinecap="round" /></>}
      </g>
      <circle cx="120" cy="70" r="38" fill="#4f3325" />
      {photo
        ? <image href={photo} x="86" y="36" width="68" height="68" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
        : <><circle cx="120" cy="70" r="34" fill="#d88952" /><path d="M88 65q4-38 34-35 31 2 31 36-17-18-34-12-18 7-31 11Z" fill="#453421" /><circle cx="107" cy="70" r="3" fill="#302418" /><circle cx="133" cy="70" r="3" fill="#302418" /><path d="M108 84q12 10 24 0" fill="none" stroke="#fff8ef" strokeWidth="4" strokeLinecap="round" /><text x="120" y="115" textAnchor="middle" fill="#453421" fontSize="10" fontWeight="800">{initials}</text></>}
    </svg>
    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full bg-cream/90 px-3 py-2 text-xs font-bold text-espresso backdrop-blur-xl"><span>{['First steps', 'Building rhythm', 'Getting stronger', 'In your element'][stage]}</span><span>LVL {stage + 1}</span></div>
  </div>
}
