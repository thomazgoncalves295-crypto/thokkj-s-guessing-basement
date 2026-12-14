import { distanceKm, scoreFor } from './geo'
import { generateLocations } from './locations'
import type { Action, GameLocation, GameSettings, GameState, LatLng, RoundGuess } from './types'

/** Extra time the host waits after the clock hits zero, so last-second guesses arrive. */
const GRACE_MS = 1500

/**
 * The authoritative game. Runs in the host's browser (or locally for singleplayer)
 * and pushes a fresh GameState to `publish` on every change.
 */
export class HostController {
  private state: GameState
  private locations: GameLocation[] = []
  private guesses = new Map<string, LatLng>()
  private deadline: number | null = null
  private timer: ReturnType<typeof setTimeout> | null = null
  private generation = 0

  constructor(
    hostId: string,
    hostName: string,
    settings: GameSettings,
    private publish: (s: GameState) => void,
  ) {
    this.state = {
      hostId,
      phase: 'lobby',
      settings,
      players: [{ id: hostId, name: hostName, total: 0, connected: true }],
      round: 0,
      current: null,
      timeLeftMs: null,
      guessed: [],
      results: [],
      loadingProgress: 0,
      error: null,
    }
  }

  snapshot(): GameState {
    return {
      ...this.state,
      timeLeftMs: this.deadline === null ? null : Math.max(0, this.deadline - Date.now()),
    }
  }

  private update(patch: Partial<GameState>) {
    this.state = { ...this.state, ...patch }
    this.publish(this.snapshot())
  }

  handle(from: string, action: Action) {
    const s = this.state
    const isHost = from === s.hostId
    switch (action.type) {
      case 'join': {
        const name = action.name.slice(0, 24).trim() || 'Player'
        const existing = s.players.find((p) => p.id === from)
        const players = existing
          ? s.players.map((p) => (p.id === from ? { ...p, name, connected: true } : p))
          : [...s.players, { id: from, name, total: 0, connected: true }]
        this.update({ players })
        break
      }
      case 'settings':
        if (isHost && (s.phase === 'lobby' || s.phase === 'final')) {
          this.update({ settings: action.settings })
        }
        break
      case 'start':
        if (isHost && (s.phase === 'lobby' || s.phase === 'final')) void this.start()
        break
      case 'guess':
        if (
          s.phase === 'playing' &&
          action.round === s.round &&
          !this.guesses.has(from) &&
          s.players.some((p) => p.id === from)
        ) {
          this.guesses.set(from, action.guess)
          this.update({ guessed: [...s.guessed, from] })
          this.maybeEndRound()
        }
        break
      case 'next':
        if (isHost && s.phase === 'roundResult') {
          if (s.round + 1 < this.locations.length) this.startRound(s.round + 1)
          else this.update({ phase: 'final' })
        }
        break
      case 'lobby':
        if (isHost && s.phase === 'final') this.update({ phase: 'lobby', results: [] })
        break
    }
  }

  playerLeft(id: string) {
    this.update({
      players: this.state.players.map((p) => (p.id === id ? { ...p, connected: false } : p)),
    })
    this.maybeEndRound()
  }

  private async start() {
    const gen = ++this.generation
    this.update({
      phase: 'loading',
      loadingProgress: 0,
      error: null,
      results: [],
      players: this.state.players
        .filter((p) => p.connected)
        .map((p) => ({ ...p, total: 0 })),
    })
    try {
      const locs = await generateLocations(this.state.settings, (done) => {
        if (gen === this.generation) this.update({ loadingProgress: done })
      })
      if (gen !== this.generation) return
      this.locations = locs
      this.startRound(0)
    } catch (e) {
      if (gen === this.generation) {
        this.update({ phase: 'lobby', error: e instanceof Error ? e.message : String(e) })
      }
    }
  }

  private startRound(round: number) {
    this.clearTimer()
    this.guesses.clear()
    const loc = this.locations[round]
    const limit = this.state.settings.timeLimit
    this.deadline = limit > 0 ? Date.now() + limit * 1000 : null
    if (limit > 0) this.timer = setTimeout(() => this.endRound(), limit * 1000 + GRACE_MS)
    this.update({
      phase: 'playing',
      round,
      current: { panoId: loc.panoId, heading: loc.heading },
      guessed: [],
    })
  }

  private maybeEndRound() {
    const s = this.state
    if (s.phase !== 'playing') return
    const waiting = s.players.filter((p) => p.connected && !this.guesses.has(p.id))
    if (waiting.length === 0) this.endRound()
  }

  private endRound() {
    if (this.state.phase !== 'playing') return
    this.clearTimer()
    this.deadline = null
    const s = this.state
    const location = this.locations[s.round]
    const guesses: RoundGuess[] = s.players
      .filter((p) => p.connected || this.guesses.has(p.id))
      .map((p) => {
        const guess = this.guesses.get(p.id) ?? null
        const km = guess ? distanceKm(guess, location) : null
        return {
          playerId: p.id,
          guess,
          distanceKm: km,
          points: km === null ? 0 : scoreFor(km, s.settings.region),
        }
      })
    const players = s.players.map((p) => ({
      ...p,
      total: p.total + (guesses.find((g) => g.playerId === p.id)?.points ?? 0),
    }))
    this.update({
      phase: 'roundResult',
      current: null,
      players,
      results: [...s.results, { location, guesses }],
    })
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }

  dispose() {
    this.clearTimer()
    this.generation++
  }
}
