import type { CatalogExercise } from '../types'
import { EXERCISE_DATA_BASE } from './dataBase'

let cache: CatalogExercise[] | null = null

export async function loadCatalog(): Promise<CatalogExercise[]> {
  if (cache) return cache
  // Prefer the vendored catalog so the library still lists if Pages is slow.
  const local = await fetch('/catalog.json')
  if (local.ok) {
    cache = (await local.json()) as CatalogExercise[]
    return cache
  }
  const remote = await fetch(`${EXERCISE_DATA_BASE}/catalog.json`)
  if (!remote.ok) throw new Error('Could not load the exercise catalog')
  cache = (await remote.json()) as CatalogExercise[]
  return cache
}

export function catalogById(catalog: CatalogExercise[]): Map<string, CatalogExercise> {
  return new Map(catalog.map((exercise) => [exercise.id, exercise]))
}

export function muscleNames(catalog: CatalogExercise[]): string[] {
  return [...new Set(catalog.flatMap((exercise) => exercise.muscles.map((muscle) => muscle.name)))].sort()
}
