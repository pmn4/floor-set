import { ExerciseViewer } from '../components/ExerciseViewer'
import { RestTimer } from '../components/RestTimer'
import { SetLogger } from '../components/SetLogger'
import { logKey } from '../lib/storage'
import type { CatalogExercise, Session, SetLog, Sex } from '../types'

export function SessionScreen({
  session,
  catalog,
  sex,
  restLeft,
  onSex,
  onBack,
  onIndex,
  onLog,
  onCompleteSet,
  onAdjustRest,
  onSkipRest,
}: {
  session: Session
  catalog: Map<string, CatalogExercise>
  sex: Sex
  restLeft: number | null
  onSex: (sex: Sex) => void
  onBack: () => void
  onIndex: (index: number) => void
  onLog: (exerciseId: string, setIndex: number, patch: Partial<SetLog>) => void
  onCompleteSet: (exerciseId: string, setIndex: number) => void
  onAdjustRest: (delta: number) => void
  onSkipRest: () => void
}) {
  const item = session.workout.exercises[session.exerciseIndex]
  const meta = item ? catalog.get(item.id) : undefined
  const key = item ? logKey(session.exerciseIndex, item.id) : ''
  const total = session.workout.exercises.length
  const doneSets = Object.values(session.logs).flat().filter((log) => log.done).length
  const allSets = Object.values(session.logs).flat().length
  const progress = allSets ? Math.round((100 * doneSets) / allSets) : 0

  if (!item || !meta) {
    return (
      <div className="stack">
        <button type="button" className="ghost" onClick={onBack}>
          Back
        </button>
        <p className="error">This exercise is missing from the catalog.</p>
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="ghost" onClick={onBack}>
          Close
        </button>
        <div className="grow">
          <p className="kicker">
            {session.exerciseIndex + 1} / {total}
            {item.superset ? ` · ${item.superset}` : ''}
          </p>
          <h2>{meta.name}</h2>
        </div>
      </div>

      <div className="progress" aria-label={`${progress}% of sets logged`}>
        <span style={{ width: `${progress}%` }} />
      </div>

      <ExerciseViewer exercise={meta} sex={sex} onSex={onSex} />

      <div className="card stack">
        <div className="row">
          <strong>
            {item.sets} × {item.reps}
          </strong>
          <span className="muted grow">{item.restSec}s rest</span>
        </div>
        <SetLogger
          logs={session.logs[key] ?? []}
          targetReps={item.reps}
          onChange={(setIndex, patch) => onLog(key, setIndex, patch)}
          onComplete={(setIndex) => onCompleteSet(key, setIndex)}
        />
      </div>

      {restLeft !== null ? <RestTimer remaining={restLeft} onAdjust={onAdjustRest} onSkip={onSkipRest} /> : null}

      <div className="toolbar">
        <button type="button" disabled={session.exerciseIndex === 0} onClick={() => onIndex(session.exerciseIndex - 1)}>
          Prev
        </button>
        <button
          type="button"
          className="primary"
          disabled={session.exerciseIndex >= total - 1}
          onClick={() => onIndex(session.exerciseIndex + 1)}
        >
          Next
        </button>
      </div>
    </div>
  )
}
