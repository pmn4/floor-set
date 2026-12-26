import { useEffect, useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { TODAY_WORKOUT } from './data/todayWorkout'
import { catalogById, loadCatalog } from './lib/catalog'
import { cueRestDone, unlockAudio } from './lib/cue'
import { workoutFromLocation } from './lib/share'
import { loadState, saveState, startSession } from './lib/storage'
import { LibraryScreen } from './screens/LibraryScreen'
import { SessionScreen } from './screens/SessionScreen'
import { TodayScreen } from './screens/TodayScreen'
import { WorkoutsScreen } from './screens/WorkoutsScreen'
import type { AppState, CatalogExercise, Session, SetLog, Sex, Tab, Workout } from './types'

function bootState(): AppState {
  const loaded = loadState()
  const shared = workoutFromLocation()
  if (!shared) return loaded
  return {
    ...loaded,
    workouts: [shared, ...loaded.workouts.filter((workout) => workout.id !== shared.id)],
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (workoutFromLocation() ? 'workouts' : 'today'))
  const [catalog, setCatalog] = useState<CatalogExercise[]>([])
  const [catalogError, setCatalogError] = useState('')
  const [state, setState] = useState<AppState>(() => bootState())
  const [inSession, setInSession] = useState(Boolean(state.session))
  const [restLeft, setRestLeft] = useState<number | null>(null)
  const byId = useMemo(() => catalogById(catalog), [catalog])

  useEffect(() => {
    loadCatalog()
      .then(setCatalog)
      .catch((error: unknown) => {
        console.error(error)
        setCatalogError('The exercise catalog could not be loaded.')
      })
  }, [])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (restLeft === null) return
    const timer = window.setTimeout(() => {
      if (restLeft <= 1) {
        void cueRestDone()
        setRestLeft(null)
        return
      }
      setRestLeft(restLeft - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [restLeft])

  function patch(partial: Partial<AppState>) {
    setState((current) => ({ ...current, ...partial }))
  }

  function setSex(sex: Sex) {
    patch({ sex })
  }

  function begin(workout: Workout) {
    unlockAudio()
    patch({ session: startSession(workout) })
    setInSession(true)
    setRestLeft(null)
  }

  function updateSession(updater: (session: Session) => Session) {
    setState((current) => (current.session ? { ...current, session: updater(current.session) } : current))
  }

  function logSet(exerciseId: string, setIndex: number, next: Partial<SetLog>) {
    updateSession((session) => ({
      ...session,
      logs: {
        ...session.logs,
        [exerciseId]: session.logs[exerciseId].map((log, index) => (index === setIndex ? { ...log, ...next } : log)),
      },
    }))
  }

  function completeSet(key: string, setIndex: number) {
    unlockAudio()
    const session = state.session
    if (!session) return
    const current = session.logs[key]?.[setIndex]
    const becomingDone = !current?.done
    logSet(key, setIndex, { done: becomingDone })
    if (becomingDone && state.autoRest) {
      const exercise = session.workout.exercises[session.exerciseIndex]
      setRestLeft(exercise?.restSec ?? 60)
    }
  }

  function saveWorkout(workout: Workout) {
    setState((current) => ({
      ...current,
      workouts: [workout, ...current.workouts.filter((item) => item.id !== workout.id)],
    }))
  }

  if (catalogError) {
    return (
      <div className="app">
        <p className="error">{catalogError}</p>
      </div>
    )
  }

  if (!catalog.length) {
    return (
      <div className="app">
        <p className="muted">Loading the floor…</p>
      </div>
    )
  }

  return (
    <div className={inSession ? 'app session' : 'app'}>
      {inSession && state.session ? (
        <SessionScreen
          session={state.session}
          catalog={byId}
          sex={state.sex}
          restLeft={restLeft}
          onSex={setSex}
          onBack={() => setInSession(false)}
          onIndex={(index) => updateSession((session) => ({ ...session, exerciseIndex: index }))}
          onLog={logSet}
          onCompleteSet={completeSet}
          onAdjustRest={(delta) => setRestLeft((value) => (value === null ? null : Math.max(0, value + delta)))}
          onSkipRest={() => setRestLeft(null)}
        />
      ) : null}

      {!inSession && tab === 'today' ? (
        <TodayScreen
          catalog={byId}
          session={state.session}
          onStart={begin}
          onResume={() => setInSession(true)}
        />
      ) : null}

      {!inSession && tab === 'library' ? <LibraryScreen catalog={catalog} sex={state.sex} onSex={setSex} /> : null}

      {!inSession && tab === 'workouts' ? (
        <WorkoutsScreen
          workouts={state.workouts.length ? state.workouts : [TODAY_WORKOUT]}
          catalog={catalog}
          onSave={saveWorkout}
          onDelete={(id) => patch({ workouts: state.workouts.filter((workout) => workout.id !== id) })}
          onStart={begin}
        />
      ) : null}

      {!inSession ? <BottomNav tab={tab} onTab={setTab} /> : null}
    </div>
  )
}
