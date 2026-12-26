import type { Sex } from './player/asset'

export type { Sex }

export type Tab = 'today' | 'library' | 'workouts'

export interface CatalogMuscle {
  name: string
  share: number
}

export interface CatalogMistake {
  id: string
  region: string
  label: string
}

export interface CatalogExercise {
  id: string
  name: string
  fps: number
  frames: number
  muscles: CatalogMuscle[]
  mistakes: CatalogMistake[]
  set?: string
}

export interface WorkoutExercise {
  id: string
  sets: number
  reps: string
  restSec: number
  superset?: string
}

export interface Workout {
  id: string
  name: string
  date?: string
  exercises: WorkoutExercise[]
}

export interface SetLog {
  weight: string
  reps: string
  done: boolean
}

export interface Session {
  workout: Workout
  exerciseIndex: number
  logs: Record<string, SetLog[]>
  startedAt: number
}

export interface AppState {
  sex: Sex
  autoRest: boolean
  session: Session | null
  workouts: Workout[]
}
