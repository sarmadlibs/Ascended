type TraineeCharacterProps = {
  name: string
  photo: string
  color: string
  stage: number
  className?: string
  variant?: 'avatar' | 'full'
  characterStyle?: 'masculine' | 'feminine'
}

export const stageNames = ['First steps', 'Building rhythm', 'Getting stronger', 'In your element']

export default function TraineeCharacter({
  name,
  photo,
  color,
  stage,
  className = '',
  variant = 'avatar',
  characterStyle = 'masculine',
}: TraineeCharacterProps) {
  const safeStage = Math.max(0, Math.min(3, stage))
  const image = `/images/trainee/${characterStyle}-stage-${safeStage + 1}.png`

  if (variant === 'avatar') {
    return <div className={`relative shrink-0 ${className}`} aria-label={`${name || 'Your trainee'}, ${stageNames[safeStage]}`}>
      <div className="absolute inset-0 rounded-[30%] transition-transform duration-700 ease-fluid" style={{ backgroundColor: color, opacity: .5, transform: `rotate(${safeStage * 2}deg) scale(${1 + safeStage * .025})` }} />
      <div className="absolute inset-[6%] overflow-hidden rounded-[28%] border-4 border-cream bg-[#f7e3d5] shadow-[0_16px_36px_rgba(69,52,33,.18)]">
        <img src={photo || image} alt="" className={`size-full transition-transform duration-700 ${photo ? 'object-cover' : 'scale-[1.7] object-cover object-[50%_14%]'}`} />
      </div>
      <span className="absolute -right-1 -bottom-1 grid size-[31%] min-h-9 min-w-9 place-items-center rounded-full border-4 border-cream bg-amber text-[10px] font-extrabold text-espresso">{safeStage + 1}</span>
    </div>
  }

  return <div className={`group relative overflow-hidden rounded-[30px] bg-[#f8e5d7] ${className}`} aria-label={`${name || 'Your trainee'}, ${stageNames[safeStage]}`}>
    <div className="absolute inset-x-[12%] bottom-[4%] h-[14%] rounded-full blur-2xl transition-colors duration-700" style={{ backgroundColor: color, opacity: .16 }} />
    <img src={image} alt={`${name || 'Your trainee'} at the ${stageNames[safeStage]} stage`} className="absolute inset-0 size-full object-contain p-2 transition-transform duration-700 ease-fluid motion-safe:group-hover:scale-[1.025]" />
    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full bg-cream/92 px-4 py-2.5 text-xs font-bold text-espresso shadow-sm backdrop-blur-xl"><span>{stageNames[safeStage]}</span><span>Stage {safeStage + 1}</span></div>
  </div>
}
