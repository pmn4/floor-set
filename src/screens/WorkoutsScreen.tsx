import { useMemo, useState } from 'react'
import { downloadWorkout, shareUrl } from '../lib/share'
import { isWorkout, newWorkoutId } from '../lib/storage'
import type { CatalogExercise, Workout, WorkoutExercise } from '../types'

const BLANK: WorkoutExercise = { id: '', sets: 3, reps: '8-10', restSec: 60 }

export function WorkoutsScreen({
  workouts,
  catalog,
  onSave,
  onDelete,
  onStart,
}: {
  workouts: Workout[]
  catalog: CatalogExercise[]
  onSave: (workout: Workout) => void
  onDelete: (id: string) => void
  onStart: (workout: Workout) => void
}) {
  const [editing, setEditing] = useState<Workout | null>(null)
  const [importError, setImportError] = useState('')
  const names = useMemo(() => new Map(catalog.map((exercise) => [exercise.id, exercise.name])), [catalog])

  function create() {
    setEditing({
      id: newWorkoutId(),
      name: 'New workout',
      exercises: [{ ...BLANK, id: catalog[0]?.id ?? 'dumbbell-lateral-raise' }],
    })
  }

  async function importFile(file: File) {
    setImportError('')
    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (!isWorkout(parsed)) throw new Error('That file is not a workout JSON.')
      onSave({ ...parsed, id: parsed.id || newWorkoutId() })
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Import failed')
    }
  }

  if (editing) {
    return (
      <WorkoutEditor
        workout={editing}
        catalog={catalog}
        onCancel={() => setEditing(null)}
        onSave={(workout) => {
          onSave(workout)
          setEditing(null)
        }}
      />
    )
  }

  return (
    <div className="stack">
      <header>
        <p className="kicker">Saved sessions</p>
        <h1>Workouts</h1>
      </header>
      <div className="toolbar">
        <button type="button" className="primary" onClick={create}>
          New workout
        </button>
        <label className="ghost" style={{ display: 'grid', placeItems: 'center', minHeight: 48, borderRadius: 14, padding: '0 14px' }}>
          Import JSON
          <input
            className="hidden-file"
            type="file"
            accept="application/json"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
              event.target.value = ''
            }}
          />
        </label>
      </div>
      {importError ? <p className="error">{importError}</p> : null}
      <div className="stack">
        {workouts.map((workout) => (
          <article className="card stack" key={workout.id}>
            <div>
              <h2>{workout.name}</h2>
              <p className="muted small">
                {workout.exercises.length} exercises
                {workout.date ? ` · ${workout.date}` : ''}
              </p>
            </div>
            <ol className="muted small">
              {workout.exercises.map((item) => (
                <li key={`${workout.id}-${item.id}-${item.superset ?? ''}`}>
                  {names.get(item.id) ?? item.id} · {item.sets} × {item.reps}
                  {item.superset ? ` · ${item.superset}` : ''}
                </li>
              ))}
            </ol>
            <div className="toolbar">
              <button type="button" className="primary" onClick={() => onStart(workout)}>
                Start
              </button>
              <button type="button" onClick={() => setEditing(workout)}>
                Edit
              </button>
            </div>
            <div className="toolbar">
              <button type="button" onClick={() => downloadWorkout(workout)}>
                Export
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(shareUrl(workout))
                }}
              >
                Copy link
              </button>
              {workout.id.startsWith('today-') ? null : (
                <button type="button" className="danger" onClick={() => onDelete(workout.id)}>
                  Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function WorkoutEditor({
  workout,
  catalog,
  onCancel,
  onSave,
}: {
  workout: Workout
  catalog: CatalogExercise[]
  onCancel: () => void
  onSave: (workout: Workout) => void
}) {
  const [draft, setDraft] = useState(workout)
  const [pick, setPick] = useState(catalog[0]?.id ?? '')

  function updateExercise(index: number, patch: Partial<WorkoutExercise>) {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function move(index: number, delta: number) {
    setDraft((current) => {
      const next = [...current.exercises]
      const target = index + delta
      if (target < 0 || target >= next.length) return current
      const [row] = next.splice(index, 1)
      next.splice(target, 0, row)
      return { ...current, exercises: next }
    })
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="ghost" onClick={onCancel}>
          Cancel
        </button>
        <h1 className="grow">Edit workout</h1>
      </div>
      <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} aria-label="Workout name" />
      {draft.exercises.map((item, index) => (
        <div className="card builder-ex" key={`${item.id}-${index}`}>
          <select value={item.id} onChange={(event) => updateExercise(index, { id: event.target.value })} aria-label="Exercise">
            {catalog.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </select>
          <div className="row">
            <input
              inputMode="numeric"
              value={item.sets}
              onChange={(event) => updateExercise(index, { sets: Number(event.target.value) || 1 })}
              aria-label="Sets"
            />
            <input value={item.reps} onChange={(event) => updateExercise(index, { reps: event.target.value })} aria-label="Reps" />
            <input
              inputMode="numeric"
              value={item.restSec}
              onChange={(event) => updateExercise(index, { restSec: Number(event.target.value) || 0 })}
              aria-label="Rest seconds"
            />
          </div>
          <input
            value={item.superset ?? ''}
            placeholder="Superset label, e.g. A1"
            onChange={(event) => updateExercise(index, { superset: event.target.value || undefined })}
            aria-label="Superset label"
          />
          <div className="toolbar">
            <button type="button" onClick={() => move(index, -1)}>
              Up
            </button>
            <button type="button" onClick={() => move(index, 1)}>
              Down
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => setDraft({ ...draft, exercises: draft.exercises.filter((_, i) => i !== index) })}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      <div className="row">
        <select className="grow" value={pick} onChange={(event) => setPick(event.target.value)} aria-label="Add exercise">
          {catalog.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setDraft({ ...draft, exercises: [...draft.exercises, { ...BLANK, id: pick }] })}
        >
          Add
        </button>
      </div>
      <button type="button" className="primary" onClick={() => onSave(draft)} disabled={!draft.exercises.length}>
        Save workout
      </button>
    </div>
  )
}
