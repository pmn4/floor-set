export function RestTimer({
  remaining,
  onAdjust,
  onSkip,
}: {
  remaining: number
  onAdjust: (delta: number) => void
  onSkip: () => void
}) {
  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  return (
    <div className="timer" role="timer" aria-live="polite">
      <div className="row">
        <div className="grow">
          <p className="kicker">Rest</p>
          <strong>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </strong>
        </div>
      </div>
      <div className="toolbar">
        <button type="button" onClick={() => onAdjust(-15)}>
          −15s
        </button>
        <button type="button" onClick={() => onAdjust(15)}>
          +15s
        </button>
        <button type="button" className="primary" onClick={onSkip}>
          Skip
        </button>
      </div>
    </div>
  )
}
