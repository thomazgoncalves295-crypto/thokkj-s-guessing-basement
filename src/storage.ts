import { DEFAULT_SETTINGS, type GameSettings } from './game/types'

export function loadName(): string {
  return localStorage.getItem('tgb:name') ?? ''
}
export function saveName(n: string) {
  localStorage.setItem('tgb:name', n)
}

export function loadSettings(): GameSettings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('tgb:settings') ?? '{}') }
  } catch {
    return DEFAULT_SETTINGS
  }
}
export function saveSettings(s: GameSettings) {
  localStorage.setItem('tgb:settings', JSON.stringify(s))
}

const bestKey = (s: GameSettings) =>
  `tgb:best:${s.mode}:${s.region}:${s.rounds}:${s.timeLimit}:${s.noMove ? 'nm' : 'm'}`

/** Records a solo score; returns the previous best (null if none). */
export function recordBest(s: GameSettings, score: number): number | null {
  const raw = localStorage.getItem(bestKey(s))
  const prev = raw === null ? null : Number(raw)
  if (prev === null || score > prev) localStorage.setItem(bestKey(s), String(score))
  return prev
}
