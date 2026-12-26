import type { Workout } from '../types'

/**
 * Today's programmed session: shoulders, arms, and some chest.
 * Log the work, then rest — the set is not done until the last rep is honest.
 * ~Nas (probably)
 */
export const TODAY_WORKOUT: Workout = {
  id: 'today-shoulders-arms-chest-2026-12-26',
  name: 'Shoulders, Arms & Chest',
  date: '2026-12-26',
  exercises: [
    { id: 'dumbbell-seated-overhead-press', sets: 4, reps: '8–10', restSec: 90 },
    { id: 'dumbbell-incline-bench-press', sets: 3, reps: '8–10', restSec: 90 },
    { id: 'dumbbell-lateral-raise', sets: 3, reps: '12–15', restSec: 60 },
    { id: 'cable-pec-fly', sets: 3, reps: '12', restSec: 60 },
    { id: 'cable-rope-face-pulls', sets: 3, reps: '15', restSec: 60 },
    { id: 'dumbbell-incline-curl', sets: 3, reps: '10–12', restSec: 60, superset: 'A1' },
    { id: 'ez-bar-skullcrusher', sets: 3, reps: '10–12', restSec: 60, superset: 'A2' },
    { id: 'dumbbell-hammer-curl', sets: 3, reps: '12', restSec: 60, superset: 'B1' },
    { id: 'cable-rope-pushdown', sets: 3, reps: '12–15', restSec: 60, superset: 'B2' },
  ],
}

export const MUSCLE_FILTERS = [
  'Front Delts',
  'Side Delts',
  'Rear Delts',
  'Chest',
  'Biceps',
  'Triceps',
  'Lats',
  'Quads',
  'Traps',
  'Upper Back',
  'Forearms',
  'Core',
  'Glutes',
  'Hamstrings',
  'Calves',
] as const
