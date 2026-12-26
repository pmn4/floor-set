import { isWorkout, newWorkoutId } from './storage'
import type { Workout } from '../types'

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(payload: string) {
  const padded = payload.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((payload.length + 3) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeWorkout(workout: Workout) {
  return toBase64Url(JSON.stringify(workout))
}

export function decodeWorkout(payload: string): Workout | null {
  try {
    const parsed: unknown = JSON.parse(fromBase64Url(payload))
    if (!isWorkout(parsed)) return null
    return { ...parsed, id: parsed.id || newWorkoutId() }
  } catch {
    return null
  }
}

/** Reads a shared workout from `?workout=` or `#workout=`. */
export function workoutFromLocation(location: Location = window.location): Workout | null {
  const query = new URLSearchParams(location.search).get('workout')
  if (query) return decodeWorkout(query)
  const hash = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash
  const hashParams = new URLSearchParams(hash.includes('=') ? hash : '')
  const fromHash = hashParams.get('workout')
  if (fromHash) return decodeWorkout(fromHash)
  if (hash.startsWith('workout=')) return decodeWorkout(hash.slice('workout='.length))
  return null
}

export function shareUrl(workout: Workout) {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('workout', encodeWorkout(workout))
  return url.toString()
}

export function downloadWorkout(workout: Workout) {
  const blob = new Blob([JSON.stringify(workout, null, 2)], { type: 'application/json' })
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = `${workout.name.replace(/[^\w]+/g, '-').toLowerCase() || 'workout'}.json`
  link.click()
  URL.revokeObjectURL(href)
}
