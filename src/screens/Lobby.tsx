import { useState } from 'react'
import { REGION_LABELS } from '../game/places'
import type { GameSettings, GameState, Mode, Region } from '../game/types'
import type { Session } from '../net/session'
import { saveSettings } from '../storage'
import { PLAYER_COLORS } from '../components/leaflet'

const MODES: { id: Mode; name: string; desc: string }[] = [
  { id: 'world', name: 'Anywhere', desc: 'Cities, towns, roads, middle of nowhere' },
  { id: 'cities', name: 'Cities', desc: 'Streets of big cities only' },
  { id: 'rural', name: 'Rural', desc: 'Far from big cities: fields, villages, highways' },
]
const ROUNDS = [3, 5, 10]
const TIMES = [0, 30, 60, 120, 180]

interface Props {
  session: Session
  state: GameState
  onLeave: () => void
}

export function Lobby({ session, state, onLeave }: Props) {
  const s = state.settings
  const canEdit = session.isHost
  const [copied, setCopied] = useState(false)
  const set = (patch: Partial<GameSettings>) => {
    const next = { ...s, ...patch }
    saveSettings(next)
    session.dispatch({ type: 'settings', settings: next })
  }
  const invite = session.roomCode
    ? `${location.origin}${location.pathname}?room=${session.roomCode}`
    : ''
  const connected = state.players.filter((p) => p.connected)

  return (
    <div className="page lobby">
      <div className="topline">
        <button className="ghost" onClick={onLeave}>← Leave</button>
        {session.roomCode && (
          <div className="room-code">
            Room <strong>{session.roomCode}</strong>
            <button
              className="ghost small"
              onClick={() => {
                void navigator.clipboard.writeText(invite)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              {copied ? 'Copied!' : 'Copy invite link'}
            </button>
          </div>
        )}
      </div>

      <div className="lobby-grid">
        <section className="card">
          <h2>Game settings</h2>
          {!canEdit && <p className="note">Only the host can change these.</p>}

          <div className="setting">
            <span className="setting-label">Mode</span>
            <div className="mode-cards">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  className={`mode-card ${s.mode === m.id ? 'active' : ''}`}
                  disabled={!canEdit}
                  onClick={() => set({ mode: m.id })}
                >
                  <strong>{m.name}</strong>
                  <span>{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="setting">
            <span className="setting-label">Region</span>
            <select value={s.region} disabled={!canEdit} onChange={(e) => set({ region: e.target.value as Region })}>
              {Object.entries(REGION_LABELS).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </label>

          <div className="setting">
            <span className="setting-label">Rounds</span>
            <div className="segmented">
              {ROUNDS.map((r) => (
                <button key={r} className={s.rounds === r ? 'active' : ''} disabled={!canEdit} onClick={() => set({ rounds: r })}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="setting">
            <span className="setting-label">Time per round</span>
            <div className="segmented">
              {TIMES.map((t) => (
                <button key={t} className={s.timeLimit === t ? 'active' : ''} disabled={!canEdit} onClick={() => set({ timeLimit: t })}>
                  {t === 0 ? '∞' : t < 60 ? `${t}s` : `${t / 60}m`}
                </button>
              ))}
            </div>
          </div>

          <label className="setting toggle">
            <input type="checkbox" checked={s.noMove} disabled={!canEdit} onChange={(e) => set({ noMove: e.target.checked })} />
            <span>
              <strong>No moving</strong>: look around, but stay put
            </span>
          </label>
        </section>

        <section className="card">
          <h2>{session.roomCode ? `Players (${connected.length})` : 'Player'}</h2>
          <ul className="players">
            {connected.map((p) => (
              <li key={p.id}>
                <span className="dot" style={{ background: PLAYER_COLORS[state.players.indexOf(p) % PLAYER_COLORS.length] }} />
                {p.name}
                {p.id === state.hostId && session.roomCode && <span className="tag">host</span>}
                {p.id === session.myId && <span className="tag you">you</span>}
              </li>
            ))}
          </ul>
          {session.roomCode && (
            <p className="note">Send friends the invite link, or have them enter <strong>{session.roomCode}</strong> on the home page.</p>
          )}

          {state.error && <p className="error">{state.error}</p>}

          {canEdit ? (
            <button className="primary big wide" onClick={() => session.dispatch({ type: 'start' })}>
              Start game
            </button>
          ) : (
            <p className="waiting">Waiting for the host to start…</p>
          )}
        </section>
      </div>
    </div>
  )
}
