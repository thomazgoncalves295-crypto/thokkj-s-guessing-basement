import { useState } from 'react'
import { getToken, setToken, tokenFromBuild } from '../game/imagery'
import { loadName, saveName } from '../storage'

interface Props {
  initialCode: string
  demo: boolean
  busy: string | null
  error: string | null
  onSolo: (name: string) => void
  onCreate: (name: string) => void
  onJoin: (name: string, code: string) => void
}

export function Home({ initialCode, demo, busy, error, onSolo, onCreate, onJoin }: Props) {
  const [name, setName] = useState(loadName())
  const [code, setCode] = useState(initialCode)
  const [keyInput, setKeyInput] = useState(tokenFromBuild() ? '' : getToken())
  const playerName = name.trim() || 'Anonymous'
  const go = (fn: () => void) => {
    saveName(name.trim())
    fn()
  }

  return (
    <div className="home">
      <div className="bulb" aria-hidden />
      <header className="hero">
        <h1>
          thokkj's <span>guessing basement</span>
        </h1>
        <p className="tagline">random guessing game (just my lonely geoguessr copy lmao</p>
      </header>

      <section className="card home-card">
        <label className="field">
          <span>Your name</span>
          <input
            value={name}
            maxLength={24}
            placeholder="Anonymous"
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <div className="home-actions">
          <button className="primary big" disabled={!!busy} onClick={() => go(() => onSolo(playerName))}>
            Play solo
          </button>
          <button className="secondary big" disabled={!!busy} onClick={() => go(() => onCreate(playerName))}>
            Create a room
          </button>
        </div>

        <div className="divider"><span>or join friends</span></div>

        <form
          className="join-row"
          onSubmit={(e) => {
            e.preventDefault()
            if (code.trim()) go(() => onJoin(playerName, code.trim().toUpperCase()))
          }}
        >
          <input
            className="code-input"
            value={code}
            maxLength={5}
            placeholder="ROOM CODE"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
          />
          <button className="secondary" disabled={!!busy || code.trim().length < 5}>Join</button>
        </form>

        {busy && <p className="note">{busy}</p>}
        {error && <p className="error">{error}</p>}
      </section>

      {!tokenFromBuild() && (
        <details className="card key-card" open={demo}>
          <summary>{demo ? 'Demo mode: add a Mapillary token for street photos' : 'Mapillary token'}</summary>
          <p className="note">
            This build has no token baked in. Paste a Mapillary client token (free, from mapillary.com → Developers)
            to see street photos. It's only stored in this browser.
          </p>
          <form
            className="join-row"
            onSubmit={(e) => {
              e.preventDefault()
              setToken(keyInput)
              location.reload()
            }}
          >
            <input value={keyInput} placeholder="MLY|…" onChange={(e) => setKeyInput(e.target.value)} />
            <button className="secondary">Save &amp; reload</button>
          </form>
        </details>
      )}
    </div>
  )
}
