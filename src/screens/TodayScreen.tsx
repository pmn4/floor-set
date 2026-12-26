import { TODAY_WORKOUT } from '../data/todayWorkout'
import type { CatalogExercise, Session, Workout } from '../types'

export function TodayScreen({
  catalog,
  session,
  onStart,
  onResume,
}: {
  catalog: Map<string, CatalogExercise>
  session: Session | null
  onStart: (workout: Workout) => void
  onResume: () => void
}) {
  const workout = TODAY_WORKOUT
  const dateLabel = new Date(`${workout.date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const resumeToday = session?.workout.id === workout.id

  return (
    <div className="stack">
      <header className="topbar">
        <div>
          <p className="kicker">Today · {dateLabel}</p>
          <h1>{workout.name}</h1>
          <p className="muted">Nine lifts. Log every set before you leave the floor.</p>
        </div>
      </header>

      {resumeToday ? (
        <button type="button" className="primary" onClick={onResume}>
          Resume workout
        </button>
      ) : (
        <button type="button" className="primary" onClick={() => onStart(workout)}>
          Start workout
        </button>
      )}

      <div className="stack">
        {workout.exercises.map((item, index) => {
          const meta = catalog.get(item.id)
          return (
            <article className="exercise-row" key={item.id}>
              <div className="num">{index + 1}</div>
              <div>
                <strong>{meta?.name ?? item.id}</strong>
                <div className="muted small">
                  {item.sets} × {item.reps} · {item.restSec}s rest
                </div>
                {item.superset ? <div className="superset">Superset {item.superset}</div> : null}
              </div>
              <div className="muted small">{meta?.muscles[0]?.name ?? ''}</div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
