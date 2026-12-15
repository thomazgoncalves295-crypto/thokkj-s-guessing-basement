import { useEffect, useState } from 'react'
import { Home } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Playing } from './screens/Playing'
import { FinalScreen, RoundResultScreen } from './screens/Results'
import { useView } from './hooks'
import { imageryReady, initImagery } from './game/imagery'
import {
  createGuestSession,
  createHostSession,
  createSoloSession,
  makeRoomCode,
  type Session,
} from './net/session'
import { loadSettings } from './storage'

const roomFromUrl = () => new URLSearchParams(location.search).get('room')?.toUpperCase() ?? ''

function setUrlRoom(code: string | null) {
  const url = new URL(location.href)
  if (code) url.searchParams.set('room', code)
  else url.searchParams.delete('room')
  history.replaceState(null, '', url)
}

export default function App() {
  const [imageryChecked, setImageryChecked] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void initImagery().then((status) => {
      if (status === 'invalid') setError('Mapillary rejected the access token, so the game is running in demo mode.')
      if (status === 'noAccess')
        setError("Mapillary accepted the token but won't let it load photos (check the app's permissions on mapillary.com). Running in demo mode.")
      setImageryChecked(true)
    })
  }, [])

  const run = async (label: string, make: () => Promise<Session> | Session) => {
    setBusy(label)
    setError(null)
    try {
      setSession(await make())
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  const leave = () => {
    session?.leave()
    setSession(null)
    setUrlRoom(null)
  }

  if (!imageryChecked) return <div className="splash">Turning on the lights…</div>

  if (!session) {
    return (
      <Home
        initialCode={roomFromUrl()}
        demo={!imageryReady()}
        busy={busy}
        error={error}
        onSolo={(name) => run('Setting up…', () => createSoloSession(name, loadSettings()))}
        onCreate={(name) =>
          run('Opening a room…', async () => {
            const code = makeRoomCode()
            const s = await createHostSession(name, loadSettings(), code)
            setUrlRoom(code)
            return s
          })
        }
        onJoin={(name, code) =>
          run('Joining…', async () => {
            const s = await createGuestSession(name, code)
            setUrlRoom(code)
            return s
          })
        }
      />
    )
  }
  return <Game session={session} onLeave={leave} />
}

function Game({ session, onLeave }: { session: Session; onLeave: () => void }) {
  const view = useView(session)
  const { state } = view

  if (view.status === 'hostLeft') {
    return (
      <Center>
        <h2>The host left the basement</h2>
        <p className="note">The game ended because the host closed their tab.</p>
        <button className="primary big" onClick={onLeave}>Back home</button>
      </Center>
    )
  }
  if (!state) {
    return (
      <Center>
        <div className="spinner" />
        <h2>Looking for room {session.roomCode}…</h2>
        <p className="note">Connecting to the host. This usually takes a few seconds. Check the code if it takes longer.</p>
        <button className="ghost" onClick={onLeave}>Cancel</button>
      </Center>
    )
  }

  switch (state.phase) {
    case 'lobby':
      return <Lobby session={session} state={state} onLeave={onLeave} />
    case 'loading':
      return (
        <Center>
          <div className="spinner" />
          <h2>Finding places to drop you…</h2>
          <div className="progress">
            <div style={{ width: `${(state.loadingProgress / state.settings.rounds) * 100}%` }} />
          </div>
          <p className="note">{state.loadingProgress} / {state.settings.rounds}</p>
        </Center>
      )
    case 'playing':
      return <Playing session={session} state={state} deadline={view.deadline} />
    case 'roundResult':
      return <RoundResultScreen session={session} state={state} onLeave={onLeave} />
    case 'final':
      return <FinalScreen session={session} state={state} onLeave={onLeave} />
  }
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div className="center-page">
      <div className="card center-card">{children}</div>
    </div>
  )
}
