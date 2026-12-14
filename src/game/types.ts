export type Mode = 'world' | 'cities' | 'rural'
export type Region =
  | 'world'
  | 'europe'
  | 'north-america'
  | 'south-america'
  | 'asia'
  | 'africa'
  | 'oceania'
  | 'brazil'

export interface GameSettings {
  mode: Mode
  region: Region
  rounds: number
  /** seconds per round, 0 = unlimited */
  timeLimit: number
  noMove: boolean
}

export interface LatLng {
  lat: number
  lng: number
}

export interface GameLocation extends LatLng {
  /** Street View panorama id ('' in demo mode) */
  panoId: string
  heading: number
  /** Human readable answer shown after the round */
  label: string
}

export interface Player {
  id: string
  name: string
  total: number
  connected: boolean
}

export interface RoundGuess {
  playerId: string
  guess: LatLng | null
  distanceKm: number | null
  points: number
}

export interface RoundResult {
  location: GameLocation
  guesses: RoundGuess[]
}

export type Phase = 'lobby' | 'loading' | 'playing' | 'roundResult' | 'final'

/** State owned by the host and mirrored to every player. */
export interface GameState {
  hostId: string
  phase: Phase
  settings: GameSettings
  players: Player[]
  round: number
  /** Only the panorama for the round being played (answer coords stay hidden). */
  current: { panoId: string; heading: number } | null
  /** ms left in the round at the moment this state was sent, null = no timer */
  timeLeftMs: number | null
  /** ids of players that already guessed this round */
  guessed: string[]
  results: RoundResult[]
  loadingProgress: number
  error: string | null
}

export type Action =
  | { type: 'join'; name: string }
  | { type: 'guess'; round: number; guess: LatLng }
  | { type: 'settings'; settings: GameSettings }
  | { type: 'start' }
  | { type: 'next' }
  | { type: 'lobby' }

export const DEFAULT_SETTINGS: GameSettings = {
  mode: 'world',
  region: 'world',
  rounds: 5,
  timeLimit: 120,
  noMove: false,
}
