import type { SetLog } from '../types'

export function SetLogger({
  logs,
  targetReps,
  onChange,
  onComplete,
}: {
  logs: SetLog[]
  targetReps: string
  onChange: (index: number, patch: Partial<SetLog>) => void
  onComplete: (index: number) => void
}) {
  return (
    <div className="sets">
      {logs.map((log, index) => (
        <div className="set-row" key={index}>
          <div className="num">{index + 1}</div>
          <input
            inputMode="decimal"
            aria-label={`Set ${index + 1} weight in pounds`}
            placeholder="lbs"
            value={log.weight}
            onChange={(event) => onChange(index, { weight: event.target.value })}
          />
          <input
            inputMode="numeric"
            aria-label={`Set ${index + 1} reps`}
            placeholder={targetReps}
            value={log.reps}
            onChange={(event) => onChange(index, { reps: event.target.value })}
          />
          <button
            type="button"
            className="check"
            aria-pressed={log.done}
            aria-label={log.done ? `Set ${index + 1} completed` : `Mark set ${index + 1} complete`}
            onClick={() => onComplete(index)}
          >
            {log.done ? '✓' : ''}
          </button>
        </div>
      ))}
    </div>
  )
}
