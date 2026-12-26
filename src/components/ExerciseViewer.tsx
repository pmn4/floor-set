import { useEffect, useRef, useState } from 'react'
import { ExercisePlayer } from '../player'
import type { CatalogExercise, Sex } from '../types'
import { EXERCISE_DATA_BASE } from '../lib/dataBase'

const SPEEDS = [0.5, 1, 1.5] as const

export function ExerciseViewer({
  exercise,
  sex,
  onSex,
}: {
  exercise: CatalogExercise
  sex: Sex
  onSex: (sex: Sex) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playerRef = useRef<ExercisePlayer | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [muscle, setMuscle] = useState(0)
  const [mistakeId, setMistakeId] = useState<string | null>(null)
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const player = new ExercisePlayer(canvas, {
      data: EXERCISE_DATA_BASE,
      accent: 0xd6ff3f,
      background: 0x05070a,
      autoRotate: false,
      onMuscle: (hit) => setMuscle((current) => (current === hit ? 0 : hit)),
    })
    playerRef.current = player
    return () => {
      player.dispose()
      playerRef.current = null
    }
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return
    let cancelled = false
    setReady(false)
    setError('')
    setMuscle(0)
    setMistakeId(null)
    setWrong(false)
    player
      .load(
        exercise.id,
        sex,
        exercise.muscles.map((item) => item.share),
      )
      .then((ok) => {
        if (cancelled || ok === false) return
        player.speed = speed
        if (playing) player.play()
        else player.pause()
        setReady(true)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof DOMException && err.name === 'AbortError') return
        console.error(err)
        setError('Could not load this 3D clip. Check the connection and try again.')
      })
    return () => {
      cancelled = true
    }
    // Reload when the lift or body changes. Speed/play are applied after load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, sex])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return
    player.select(muscle)
  }, [muscle, ready])

  useEffect(() => {
    const player = playerRef.current
    if (!player || !ready) return
    const mistake = exercise.mistakes.find((item) => item.id === mistakeId) ?? null
    player.compare(mistake, wrong)
  }, [exercise.mistakes, mistakeId, wrong, ready])

  function togglePlay() {
    const player = playerRef.current
    if (!player) return
    if (player.playing) player.pause()
    else player.play()
    setPlaying(player.playing)
  }

  function changeSpeed(next: number) {
    setSpeed(next)
    if (playerRef.current) playerRef.current.speed = next
  }

  function pickMistake(id: string) {
    if (mistakeId === id && wrong) {
      setMistakeId(null)
      setWrong(false)
      return
    }
    setMistakeId(id)
    setWrong(true)
  }

  return (
    <section className="stack" aria-label="3D exercise viewer">
      <div className="viewer sticky-viewer">
        <canvas ref={canvasRef} aria-label="3D exercise. Drag to rotate, pinch to zoom." />
        {!ready && !error ? <div className="viewer-status">Loading 3D…</div> : null}
        {error ? <div className="viewer-status error">{error}</div> : null}
      </div>

      <div className="row">
        <div className="sex grow">
          <button type="button" className="seg" aria-pressed={sex === 'male'} onClick={() => onSex('male')}>
            Male
          </button>
          <button type="button" className="seg" aria-pressed={sex === 'female'} onClick={() => onSex('female')}>
            Female
          </button>
        </div>
      </div>

      <div className="toolbar">
        <button type="button" onClick={togglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => playerRef.current?.zoom(0.85)} aria-label="Zoom in">
          Zoom +
        </button>
        <button type="button" onClick={() => playerRef.current?.zoom(1.18)} aria-label="Zoom out">
          Zoom −
        </button>
      </div>

      <div className="speeds" role="group" aria-label="Playback speed">
        {SPEEDS.map((value) => (
          <button key={value} type="button" className="seg" aria-pressed={speed === value} onClick={() => changeSpeed(value)}>
            {value}x
          </button>
        ))}
      </div>

      <div className="chips" role="group" aria-label="Working muscles">
        {exercise.muscles.map((item, index) => (
          <button
            key={item.name}
            type="button"
            className="chip"
            aria-pressed={muscle === index + 1}
            onClick={() => setMuscle((current) => (current === index + 1 ? 0 : index + 1))}
          >
            {item.name}
          </button>
        ))}
      </div>

      {exercise.mistakes.length ? (
        <div className="stack">
          <p className="kicker">Form check</p>
          <div className="chips">
            <button
              type="button"
              className="chip"
              aria-pressed={!mistakeId}
              onClick={() => {
                setMistakeId(null)
                setWrong(false)
              }}
            >
              Whole body
            </button>
            {exercise.mistakes.map((item) => (
              <button
                key={item.id}
                type="button"
                className="chip"
                aria-pressed={mistakeId === item.id}
                onClick={() => pickMistake(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {mistakeId ? (
            <div className="toolbar">
              <button type="button" className="seg" aria-pressed={!wrong} onClick={() => setWrong(false)}>
                Good Form
              </button>
              <button type="button" className="seg" aria-pressed={wrong} onClick={() => setWrong(true)}>
                {exercise.mistakes.find((item) => item.id === mistakeId)?.label ?? 'Mistake'}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
