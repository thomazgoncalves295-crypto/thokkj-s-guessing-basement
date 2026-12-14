import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export function baseMap(el: HTMLElement, opts: L.MapOptions = {}) {
  const map = L.map(el, {
    worldCopyJump: true,
    minZoom: 1,
    zoomSnap: 0.5,
    attributionControl: true,
    ...opts,
  }).setView([20, 0], 1.5)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map)
  // keep tiles filling the box when it grows/shrinks (hover expand, window resize)
  const ro = new ResizeObserver(() => map.invalidateSize())
  ro.observe(el)
  map.on('unload', () => ro.disconnect())
  return map
}

export const PLAYER_COLORS = ['#4fd1c5', '#f472b6', '#a78bfa', '#60a5fa', '#facc15', '#fb923c', '#34d399', '#f87171']

export function pin(color: string, label?: string) {
  return L.divIcon({
    className: 'pin',
    html: `<div class="pin-dot" style="background:${color}"></div>${label ? `<div class="pin-label">${label}</div>` : ''}`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

export function flag() {
  return L.divIcon({
    className: 'pin',
    html: '<div class="pin-flag">⚑</div>',
    iconSize: [26, 26],
    iconAnchor: [6, 24],
  })
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}
