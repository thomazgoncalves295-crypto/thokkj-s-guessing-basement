import { useEffect, useState } from 'react'
import { GuessMap } from '../components/GuessMap'
import { StreetView } from '../components/StreetView'
import { useNow } from '../hooks'
import type { GameState, LatLng } from '../game/types'
import type { Session } from '../net/session'

interface Props {
  session: Session
  state: GameState
  deadline: number | null
}

export function Playing({ session, state, deadline }: Props) {
  const [guess, setGuess] = useState<LatLng | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const now = useNow()
  const round = state.round
  const iGuessed = state.guessed.includes(session.myId)
  const current = state.current!
  const left = deadline === null ? null : Math.max(0, deadline - now)
  const me = state.players.find((p) => p.id === session.myId)
  const active = state.players.filter((p) => p.connected)

  useEffect(() => {
    setGuess(null)
  }, [round])

  const submit = () => {
    if (guess && !iGuessed) session.dispatch({ type: 'guess', round, guess })
  }

  // Out of time: lock in whatever is on the map.
  useEffect(() => {
    if (left === 0 && guess && !iGuessed) submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0])

  return (
    <div className="playing">
      <StreetView panoId={current.panoId} heading={current.heading} noMove={state.settings.noMove} resetKey={resetKey} />

      <div className="hud">
        <div className="hud-box">
          <span className="hud-label">Round</span>
          <strong>{round + 1} / {state.settings.rounds}</strong>
        </div>
        <div className="hud-box">
          <span className="hud-label">Score</span>
          <strong>{(me?.total ?? 0).toLocaleString()}</strong>
        </div>
        {left !== null && (
          <div className={`hud-box ${left < 10_000 ? 'urgent' : ''}`}>
            <span className="hud-label">Time</span>
            <strong>{formatClock(left)}</strong>
          </div>
        )}
        {active.length > 1 && (
          <div className="hud-box">
            <span className="hud-label">Guessed</span>
            <strong>{state.guessed.length} / {active.length}</strong>
          </div>
        )}
      </div>

      {current.panoId && !state.settings.noMove && (
        <button className="ghost return-btn" onClick={() => setResetKey((k) => k + 1)} title="Back to the starting spot">
          ⟲ Return to start
        </button>
      )}

      {iGuessed && active.length > 1 && (
        <div className="waiting-banner">Guess locked in, waiting for the others…</div>
      )}

      <GuessMap guess={guess} locked={iGuessed} onPick={setGuess} onSubmit={submit} roundKey={round} />
    </div>
  )
}

function formatClock(ms: number) {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
