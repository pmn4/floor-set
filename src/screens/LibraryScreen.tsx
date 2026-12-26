import { useMemo, useState } from 'react'
import { ExerciseViewer } from '../components/ExerciseViewer'
import { MUSCLE_FILTERS } from '../data/todayWorkout'
import type { CatalogExercise, Sex } from '../types'

export function LibraryScreen({
  catalog,
  sex,
  onSex,
}: {
  catalog: CatalogExercise[]
  sex: Sex
  onSex: (sex: Sex) => void
}) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('')
  const [preview, setPreview] = useState<CatalogExercise | null>(null)

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return catalog.filter((exercise) => {
      const matchesQuery = words.every((word) => exercise.name.toLowerCase().includes(word) || exercise.id.includes(word))
      const matchesMuscle = !muscle || exercise.muscles.some((item) => item.name === muscle)
      return matchesQuery && matchesMuscle
    })
  }, [catalog, query, muscle])

  return (
    <div className="stack">
      <header>
        <p className="kicker">680 lifts</p>
        <h1>Library</h1>
      </header>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search exercises"
        aria-label="Search exercises"
      />
      <div className="chips" role="group" aria-label="Filter by muscle">
        <button type="button" className="chip" aria-pressed={!muscle} onClick={() => setMuscle('')}>
          All
        </button>
        {MUSCLE_FILTERS.map((name) => (
          <button key={name} type="button" className="chip" aria-pressed={muscle === name} onClick={() => setMuscle(name)}>
            {name}
          </button>
        ))}
      </div>
      <p className="muted small">{shown.length} exercises</p>
      <div className="stack">
        {shown.map((exercise) => (
          <button key={exercise.id} type="button" className="library-item" onClick={() => setPreview(exercise)}>
            <strong>{exercise.name}</strong>
            <span className="muted small">{exercise.muscles.map((item) => item.name).join(' · ')}</span>
          </button>
        ))}
      </div>

      {preview ? (
        <div className="sheet" role="dialog" aria-label={preview.name}>
          <div className="sheet-panel stack">
            <div className="row">
              <h2 className="grow">{preview.name}</h2>
              <button type="button" className="ghost" onClick={() => setPreview(null)}>
                Close
              </button>
            </div>
            <ExerciseViewer exercise={preview} sex={sex} onSex={onSex} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
