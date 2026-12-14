import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { baseMap, escapeHtml, flag, pin, PLAYER_COLORS } from './leaflet'
import type { Player, RoundResult } from '../game/types'

interface Props {
  results: RoundResult[]
  players: Player[]
  className?: string
}

export function ResultMap({ results, players, className }: Props) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!el.current) return
    const m = baseMap(el.current)
    const bounds = L.latLngBounds([])
    const showNames = players.length > 1
    results.forEach((r, ri) => {
      const answer = L.latLng(r.location.lat, r.location.lng)
      bounds.extend(answer)
      L.marker(answer, { icon: flag() })
        .bindTooltip(escapeHtml(results.length > 1 ? `Round ${ri + 1}: ${r.location.label}` : r.location.label))
        .addTo(m)
      r.guesses.forEach((g) => {
        if (!g.guess) return
        const idx = players.findIndex((p) => p.id === g.playerId)
        const color = PLAYER_COLORS[Math.max(0, idx) % PLAYER_COLORS.length]
        const name = players[idx]?.name ?? '?'
        // draw to the nearest copy of the answer so lines don't wrap the long way round
        let lng = g.guess.lng
        if (lng - answer.lng > 180) lng -= 360
        if (answer.lng - lng > 180) lng += 360
        const gp = L.latLng(g.guess.lat, lng)
        bounds.extend(gp)
        L.polyline([gp, answer], { color, weight: 2.5, dashArray: '6 6', opacity: 0.9 }).addTo(m)
        L.marker(gp, { icon: pin(color, showNames ? escapeHtml(name) : undefined) }).addTo(m)
      })
    })
    if (bounds.isValid()) m.fitBounds(bounds.pad(0.25), { maxZoom: 14 })
    return () => {
      m.remove()
    }
  }, [results, players])

  return <div ref={el} className={`resultmap ${className ?? ''}`} />
}
