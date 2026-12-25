import type { ProfilePayload, ProgramPayload } from './models'

const bodyweight = [
  ['chair-squat', 'Sit down and stand up', 'Stand in front of a sturdy chair. Reach your hips back, sit lightly, then stand up.'],
  ['wall-pushup', 'Wall push-up', 'Stand an arm’s length from a wall. Bend your elbows to move toward the wall, then push away.'],
  ['glute-bridge', 'Hip lift', 'Lie on your back with your feet flat. Lift your hips gently, then lower slowly.'],
] as const
const weighted = [
  ['goblet-squat', 'Squat holding one weight', 'Hold one light dumbbell against your chest. Sit back as if toward a chair, then stand tall.'],
  ['one-arm-row', 'One-arm dumbbell pull', 'Support one hand on a stable surface. Pull the weight toward your hip, then lower slowly. Do both sides.'],
  ['romanian-deadlift', 'Dumbbell hip hinge', 'Soften your knees and push your hips back. Keep the weights close to your legs, then stand tall.'],
] as const

export function starterPlan(profile: ProfilePayload, current: ProgramPayload): ProgramPayload {
  const { equipment, workoutMinutes, trainingDays } = profile.preferences
  const moves = equipment === 'Bodyweight' ? bodyweight : weighted
  const sorted = [...trainingDays].sort((a, b) => a - b)
  const title = 'Full-body basics'
  return {
    ...current,
    currentWeek: 1,
    focus: 'Practice a few simple moves and find a pace you can repeat.',
    chapters: [
      { id: 'start', title: 'Learn the basics', theme: 'Get comfortable with your first few moves.', weeks: 'Weeks 1–2', status: 'current' },
      { id: 'steady', title: 'Find your rhythm', theme: 'Repeat what works before making it harder.', weeks: 'Weeks 3–4', status: 'locked' },
    ],
    nextWorkout: { id: 'starter-full-body', title, duration: workoutMinutes, equipment, exercises: moves.slice(0, workoutMinutes <= 15 ? 2 : 3).map(([id, name, coachCue]) => ({ id, name, coachCue, sets: 2, reps: id === 'one-arm-row' ? '6 per side' : '8', completed: false })) },
    schedule: sorted.map((day, index) => ({ day, title, duration: workoutMinutes, status: index === 0 ? 'next' : 'planned' })),
  }
}
