import { TODAY_WORKOUT } from '../data/todayWorkout'
import type { AppState, Session, SetLog, Workout, WorkoutExercise } from '../types'

const KEY = 'floor-set:v1'

const emptyLogs = (workout: Workout): Record<string, SetLog[]> => {
  const logs: Record<string, SetLog[]> = {}
  workout.exercises.forEach((exercise, index) => {
    logs[logKey(index, exercise.id)] = Array.from({ length: exercise.sets }, () => ({
      weight: '',
      reps: '',
      done: false,
    }))
  })
  return logs
}

export function startSession(workout: Workout): Session {
  return {
    workout,
    exerciseIndex: 0,
    logs: emptyLogs(workout),
    startedAt: Date.now(),
  }
}

export function defaultState(): AppState {
  return {
    sex: 'male',
    autoRest: true,
    session: null,
    workouts: [TODAY_WORKOUT],
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      sex: parsed.sex === 'female' ? 'female' : 'male',
      autoRest: parsed.autoRest !== false,
      session: parsed.session ?? null,
      workouts: mergeWorkouts(parsed.workouts),
    }
  } catch {
    return defaultState()
  }
}

function mergeWorkouts(saved: Workout[] | undefined): Workout[] {
  const list = Array.isArray(saved) ? saved.filter(isWorkout) : []
  if (!list.some((workout) => workout.id === TODAY_WORKOUT.id)) {
    return [TODAY_WORKOUT, ...list]
  }
  return list.map((workout) => (workout.id === TODAY_WORKOUT.id ? TODAY_WORKOUT : workout))
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function isWorkout(value: unknown): value is Workout {
  if (!value || typeof value !== 'object') return false
  const workout = value as Workout
  return (
    typeof workout.id === 'string' &&
    typeof workout.name === 'string' &&
    Array.isArray(workout.exercises) &&
    workout.exercises.every(isWorkoutExercise)
  )
}

function isWorkoutExercise(value: unknown): value is WorkoutExercise {
  if (!value || typeof value !== 'object') return false
  const exercise = value as WorkoutExercise
  return (
    typeof exercise.id === 'string' &&
    typeof exercise.sets === 'number' &&
    typeof exercise.reps === 'string' &&
    typeof exercise.restSec === 'number'
  )
}

export function newWorkoutId() {
  return `workout-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** Unique even when the same lift appears twice in a custom workout. */
export function logKey(index: number, exerciseId: string) {
  return `${index}:${exerciseId}`
}
