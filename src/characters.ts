export type CoachTone = 'Supportive' | 'Technical' | 'Direct'

export type Character = {
  name: string
  role: string
  shortRole: string
  description: string
  image: string
  actionImage: string
  accentColor: string
  defaultTone: CoachTone
  specialist?: boolean
}

export const characters: Character[] = [
  {
    name: 'Marcus',
    role: 'Strength coach',
    shortRole: 'Strong and steady',
    description: 'Clear direction, calm confidence, and steady progression.',
    image: '/images/coaches/marcus-crossed.webp',
    actionImage: '/images/coaches/marcus-deadlift.webp',
    accentColor: '#b95c34',
    defaultTone: 'Direct',
  },
  {
    name: 'Maya',
    role: 'Form expert',
    shortRole: 'Warm and driven',
    description: 'Technique-first coaching that keeps every rep understandable.',
    image: '/images/coaches/maya-band.webp',
    actionImage: '/images/coaches/maya-lunge.webp',
    accentColor: '#d99b32',
    defaultTone: 'Supportive',
  },
  {
    name: 'Owen',
    role: 'Journey coach',
    shortRole: 'Relatable and real',
    description: 'Improves alongside you and makes imperfect weeks count.',
    image: '/images/coaches/owen-phone.webp',
    actionImage: '/images/coaches/owen-kettlebell.webp',
    accentColor: '#789778',
    defaultTone: 'Supportive',
  },
  {
    name: 'Leo',
    role: 'Beginner guide',
    shortRole: 'Earnest and patient',
    description: 'Remembers being new and explains every first step.',
    image: '/images/coaches/leo-dumbbells.webp',
    actionImage: '/images/coaches/leo-squat.webp',
    accentColor: '#8faec0',
    defaultTone: 'Supportive',
  },
  {
    name: 'June',
    role: 'Mobility and posture coach',
    shortRole: 'Move well daily',
    description: 'Helps you move well, sit taller, and stay pain-free as you get stronger.',
    image: '/images/coaches/june-wave.webp',
    actionImage: '/images/coaches/june-wave.webp',
    accentColor: '#b6532b',
    defaultTone: 'Supportive',
  },
  {
    name: 'Frank',
    role: 'Veteran coach',
    shortRole: 'No nonsense',
    description: 'Decades of experience, patient cues, and no wasted motion.',
    image: '/images/coaches/frank-thumb.webp',
    actionImage: '/images/coaches/frank-press.webp',
    accentColor: '#7f4a46',
    defaultTone: 'Direct',
  },
  {
    name: 'Marco',
    role: 'Nutrition specialist',
    shortRole: 'Food without lectures',
    description: 'Practical meals and recovery fuel that fit real life.',
    image: '/images/coaches/marco-groceries.webp',
    actionImage: '/images/coaches/marco-pan.webp',
    accentColor: '#4d857a',
    defaultTone: 'Supportive',
    specialist: true,
  },
  {
    name: 'Iris',
    role: 'Science specialist',
    shortRole: 'Explains the why',
    description: 'Turns training and recovery science into useful answers.',
    image: '/images/coaches/iris-point.webp',
    actionImage: '/images/coaches/iris-anatomy.webp',
    accentColor: '#8a6b9e',
    defaultTone: 'Technical',
    specialist: true,
  },
]

export const primaryCoaches = characters.filter(character => !character.specialist)
export const specialists = characters.filter(character => character.specialist)

const characterBackgrounds: Record<string, string> = {
  'frank-band.webp': '#fee7d1',
  'frank-press.webp': '#fde5d2',
  'frank-roll.webp': '#fce2cd',
  'frank-stretch.webp': '#fee8d6',
  'frank-thumb.webp': '#fee8d4',
  'iris-anatomy.webp': '#ffeadb',
  'iris-magnifier.webp': '#fee8d6',
  'iris-microscope.webp': '#fde0cc',
  'iris-point.webp': '#fee8d6',
  'iris-supplements.webp': '#fde7d5',
  'june-wall-slide.webp': '#f7dfcf',
  'june-wave.webp': '#fce8d6',
  'leo-dumbbells.webp': '#feecde',
  'leo-phone.webp': '#fde6d7',
  'leo-pushup.webp': '#fde7d3',
  'leo-ready.webp': '#fde5d0',
  'leo-squat.webp': '#fde5d2',
  'lineup.webp': '#fee3cf',
  'marco-groceries.webp': '#fee8d4',
  'marco-pan.webp': '#fee8d4',
  'marco-plate.webp': '#fee7d1',
  'marco-taste.webp': '#fdead7',
  'marcus-carry.webp': '#fee6d3',
  'marcus-crossed.webp': '#fde9d9',
  'marcus-deadlift.webp': '#fee4cd',
  'marcus-point.webp': '#fde1ca',
  'marcus-shake.webp': '#fee6d3',
  'maya-band.webp': '#fee8d6',
  'maya-curls.webp': '#fce2cd',
  'maya-hip-thrust.webp': '#fee8d6',
  'maya-lunge.webp': '#fde9d9',
  'maya-run.webp': '#fee8d4',
  'owen-kettlebell.webp': '#fee3cf',
  'owen-measure.webp': '#fde6d7',
  'owen-phone.webp': '#fee4cd',
  'owen-rest.webp': '#fdead7',
  'owen-seated.webp': '#fee8d4',
  'team-lineup-transparent.webp': '#fce8d6',
}

export function characterBackgroundFor(src: string) {
  return characterBackgrounds[src.split('/').pop() ?? ''] ?? '#fee6d3'
}
