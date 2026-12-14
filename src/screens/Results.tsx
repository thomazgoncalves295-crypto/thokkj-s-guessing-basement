import { useEffect, useMemo, useState } from 'react'
import { ResultMap } from '../components/ResultMap'
import { PLAYER_COLORS } from '../components/leaflet'
import { formatDistance, MAX_POINTS } from '../game/geo'
import type { GameState } from '../game/types'
import type { Session } from '../net/session'
import { recordBest } from '../storage'

interface Props {
  session: Session
  state: GameState
  onLeave: () => void
}

const colorOf = (state: GameState, id: string) =>
  PLAYER_COLORS[Math.max(0, state.players.findIndex((p) => p.id === id)) % PLAYER_COLORS.length]
const nameOf = (state: GameState, id: string) => state.players.find((p) => p.id === id)?.name ?? '?'

export function RoundResultScreen({ session, state }: Props) {
  const result = state.results[state.results.length - 1]
  const last = state.round + 1 >= state.settings.rounds
  const rows = [...result.guesses].sort((a, b) => b.points - a.points)
  const results = useMemo(() => [result], [result])
  const mine = result.guesses.find((g) => g.playerId === session.myId)

  return (
    <div className="page results">
      <ResultMap results={results} players={state.players} className="big" />
      <section className="card result-panel">
        <div className="result-head">
          <div>
            <span className="hud-label">Round {state.round + 1} of {state.settings.rounds}</span>
            <h2>{result.location.label || 'Somewhere'}</h2>
          </div>
          {mine && (
            <div className="my-score">
              <strong>{mine.points.toLocaleString()}</strong>
              <span>{formatDistance(mine.distanceKm)} away</span>
            </div>
          )}
        </div>
        {mine && <ScoreBar points={mine.points} />}

        {rows.length > 1 && (
          <table className="table">
            <tbody>
              {rows.map((g, i) => (
                <tr key={g.playerId} className={g.playerId === session.myId ? 'me' : ''}>
                  <td className="rank">{i + 1}</td>
                  <td><span className="dot" style={{ background: colorOf(state, g.playerId) }} />{nameOf(state, g.playerId)}</td>
                  <td className="muted">{formatDistance(g.distanceKm)}</td>
                  <td className="num">+{g.points.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {session.isHost ? (
          <button className="primary big wide" onClick={() => session.dispatch({ type: 'next' })}>
            {last ? 'See final results' : 'Next round'}
          </button>
        ) : (
          <p className="waiting">Waiting for the host…</p>
        )}
      </section>
    </div>
  )
}

function ScoreBar({ points }: { points: number }) {
  return (
    <div className="scorebar">
      <div style={{ width: `${(points / MAX_POINTS) * 100}%` }} />
    </div>
  )
}

export function FinalScreen({ session, state, onLeave }: Props) {
  const standings = [...state.players]
    .filter((p) => p.connected || state.results.some((r) => r.guesses.some((g) => g.playerId === p.id)))
    .sort((a, b) => b.total - a.total)
  const solo = session.roomCode === null
  const max = state.settings.rounds * MAX_POINTS
  const myTotal = state.players.find((p) => p.id === session.myId)?.total ?? 0
  const [prevBest, setPrevBest] = useState<number | null | undefined>(undefined)

  useEffect(() => {
    if (solo && prevBest === undefined) setPrevBest(recordBest(state.settings, myTotal))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="page results">
      <ResultMap results={state.results} players={state.players} className="big" />
      <section className="card result-panel">
        <span className="hud-label">Game over</span>
        {solo ? (
          <>
            <h2 className="final-score">
              {myTotal.toLocaleString()} <span>/ {max.toLocaleString()}</span>
            </h2>
            {prevBest !== undefined && (
              <p className="note">
                {prevBest === null
                  ? 'First game with these settings.'
                  : myTotal > prevBest
                    ? `New personal best! (was ${prevBest.toLocaleString()})`
                    : `Personal best: ${prevBest.toLocaleString()}`}
              </p>
            )}
          </>
        ) : (
          <>
            <h2>{standings[0]?.name} wins!</h2>
            <ol className="podium">
              {standings.map((p, i) => (
                <li key={p.id} className={p.id === session.myId ? 'me' : ''}>
                  <span className="rank">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span>
                  <span className="dot" style={{ background: colorOf(state, p.id) }} />
                  <span className="pname">{p.name}</span>
                  <span className="num">{p.total.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        <table className="table rounds">
          <thead>
            <tr>
              <th>#</th>
              <th>Place</th>
              {standings.map((p) => <th key={p.id} className="num">{solo ? 'Points' : p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {state.results.map((r, i) => (
              <tr key={i}>
                <td className="rank">{i + 1}</td>
                <td className="place">{r.location.label}</td>
                {standings.map((p) => {
                  const g = r.guesses.find((x) => x.playerId === p.id)
                  return (
                    <td key={p.id} className="num" title={formatDistance(g?.distanceKm ?? null)}>
                      {g ? g.points.toLocaleString() : '-'}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="row-actions">
          {session.isHost ? (
            <>
              <button className="primary big" onClick={() => session.dispatch({ type: 'start' })}>Play again</button>
              <button className="secondary big" onClick={() => session.dispatch({ type: 'lobby' })}>Change settings</button>
            </>
          ) : (
            <p className="waiting">Waiting for the host to start another game…</p>
          )}
          <button className="ghost" onClick={onLeave}>Leave</button>
        </div>
      </section>
    </div>
  )
}
