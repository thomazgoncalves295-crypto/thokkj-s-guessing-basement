import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { baseMap, pin } from './leaflet'
import type { LatLng } from '../game/types'

interface Props {
  guess: LatLng | null
  locked: boolean
  onPick: (p: LatLng) => void
  onSubmit: () => void
  roundKey: number
}

export function GuessMap({ guess, locked, onPick, onSubmit, roundKey }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const pickRef = useRef(onPick)
  const lockedRef = useRef(locked)
  pickRef.current = onPick
  lockedRef.current = locked
  const [size, setSize] = useState<'small' | 'big'>('small')
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    if (!el.current) return
    const m = baseMap(el.current)
    m.on('click', (e: L.LeafletMouseEvent) => {
      if (lockedRef.current) return
      pickRef.current({ lat: e.latlng.lat, lng: L.Util.wrapNum(e.latlng.lng, [-180, 180], true) })
    })
    map.current = m
    return () => {
      m.remove()
      map.current = null
    }
  }, [])

  // fresh view every round
  useEffect(() => {
    map.current?.setView([20, 0], 1.5)
  }, [roundKey])

  useEffect(() => {
    const m = map.current
    if (!m) return
    if (!guess) {
      marker.current?.remove()
      marker.current = null
      return
    }
    if (!marker.current) marker.current = L.marker([guess.lat, guess.lng], { icon: pin('#f5b041') }).addTo(m)
    else marker.current.setLatLng([guess.lat, guess.lng])
  }, [guess])

  const expanded = size === 'big' || pinned

  return (
    <div
      className={`guessmap ${expanded ? 'expanded' : ''}`}
      onMouseEnter={() => setSize('big')}
      onMouseLeave={() => setSize('small')}
    >
      <div className="guessmap-tools">
        <button className="ghost small" onClick={() => setPinned((p) => !p)} title="Keep the map large">
          {pinned ? 'Unpin' : 'Pin open'}
        </button>
      </div>
      <div ref={el} className="guessmap-map" />
      <button className="primary guess-btn" disabled={!guess || locked} onClick={onSubmit}>
        {locked ? 'Guess locked in' : guess ? 'Guess' : 'Click the map to place a guess'}
      </button>
    </div>
  )
}
