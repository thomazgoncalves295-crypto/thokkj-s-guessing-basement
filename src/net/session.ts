import { joinRoom, type Room } from 'trystero'
import { HostController } from '../game/engine'
import type { Action, GameSettings, GameState } from '../game/types'

const APP_ID = 'thokkj-guessing-basement'

export type Status = 'connecting' | 'connected' | 'hostLeft'

export interface SessionView {
  state: GameState | null
  /** local Date.now() timestamp when the round clock hits zero */
  deadline: number | null
  status: Status
}

/**
 * One game seen from this browser. Singleplayer and multiplayer hosts run the
 * HostController locally; multiplayer guests mirror the host's state over WebRTC.
 */
export interface Session {
  myId: string
  isHost: boolean
  roomCode: string | null
  subscribe: (cb: () => void) => () => void
  getView: () => SessionView
  dispatch: (a: Action) => void
  leave: () => void
}

class Store {
  view: SessionView = { state: null, deadline: null, status: 'connecting' }
  private listeners = new Set<() => void>()
  subscribe = (cb: () => void) => {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }
  getView = () => this.view
  set(patch: Partial<SessionView>) {
    this.view = { ...this.view, ...patch }
    for (const l of this.listeners) l()
  }
  setState(s: GameState) {
    this.set({
      state: s,
      deadline: s.timeLeftMs === null ? null : Date.now() + s.timeLeftMs,
    })
  }
}

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function makeRoomCode(): string {
  return Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')
}

function openRoom(code: string): Room {
  return joinRoom({ appId: APP_ID, identity: 'none', maxUsers: 16 }, `room-${code.toUpperCase()}`)
}

export function createSoloSession(name: string, settings: GameSettings): Session {
  const store = new Store()
  const myId = 'solo'
  const host = new HostController(myId, name, settings, (s) => store.setState(s))
  store.set({ status: 'connected' })
  store.setState(host.snapshot())
  return {
    myId,
    isHost: true,
    roomCode: null,
    subscribe: store.subscribe,
    getView: store.getView,
    dispatch: (a) => host.handle(myId, a),
    leave: () => host.dispose(),
  }
}

export async function createHostSession(
  name: string,
  settings: GameSettings,
  code: string,
): Promise<Session> {
  const store = new Store()
  const room = openRoom(code)
  const { peerId: myId } = await room.getSelf()
  const stateCh = room.makeAction<GameState>('state')
  const actCh = room.makeAction<Action>('act')

  const host = new HostController(myId, name, settings, (s) => {
    store.setState(s)
    void stateCh.send(s).catch(() => {})
  })
  actCh.onMessage((a, { peerId }) => host.handle(peerId, a))
  room.onPeerJoin(({ peerId }) => {
    void stateCh.send(host.snapshot(), { target: peerId }).catch(() => {})
  })
  room.onPeerLeave(({ peerId }) => host.playerLeft(peerId))

  store.set({ status: 'connected' })
  store.setState(host.snapshot())
  return {
    myId,
    isHost: true,
    roomCode: code,
    subscribe: store.subscribe,
    getView: store.getView,
    dispatch: (a) => host.handle(myId, a),
    leave: () => {
      host.dispose()
      void room.leave()
    },
  }
}

export async function createGuestSession(name: string, code: string): Promise<Session> {
  const store = new Store()
  const room = openRoom(code)
  const { peerId: myId } = await room.getSelf()
  const stateCh = room.makeAction<GameState>('state')
  const actCh = room.makeAction<Action>('act')
  let hostPeer: string | null = null

  // We don't know who the host is yet, so introduce ourselves to everyone;
  // only the host listens for actions.
  room.onPeerJoin(({ peerId }) => {
    void actCh.send({ type: 'join', name }, { target: peerId }).catch(() => {})
  })
  stateCh.onMessage((s, { peerId }) => {
    if (s.hostId !== peerId) return
    hostPeer = peerId
    store.set({ status: 'connected' })
    store.setState(s)
  })
  room.onPeerLeave(({ peerId }) => {
    if (peerId === hostPeer) store.set({ status: 'hostLeft' })
  })

  return {
    myId,
    isHost: false,
    roomCode: code,
    subscribe: store.subscribe,
    getView: store.getView,
    dispatch: (a) => {
      if (hostPeer) void actCh.send(a, { target: hostPeer }).catch(() => {})
    },
    leave: () => void room.leave(),
  }
}
