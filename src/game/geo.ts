import type { LatLng, Region } from './types'

const R = 6371 // km

export function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export const MAX_POINTS = 5000

/** How quickly points fall off with distance, per region (km). */
export const REGION_SCALE_KM: Record<Region, number> = {
  world: 2000,
  europe: 600,
  'north-america': 900,
  'south-america': 800,
  asia: 1100,
  africa: 1000,
  oceania: 700,
  brazil: 500,
}

export function scoreFor(km: number, region: Region): number {
  if (km < 0.025) return MAX_POINTS
  return Math.round(MAX_POINTS * Math.exp(-km / REGION_SCALE_KM[region]))
}

export function formatDistance(km: number | null): string {
  if (km === null) return 'no guess'
  if (km < 1) return `${Math.round(km * 1000)} m`
  if (km < 100) return `${km.toFixed(1)} km`
  return `${Math.round(km).toLocaleString()} km`
}

/** Random point offset from `c` by up to `maxKm`, uniform over the disc. */
export function jitter(c: LatLng, maxKm: number): LatLng {
  const r = maxKm * Math.sqrt(Math.random())
  const t = Math.random() * 2 * Math.PI
  const dLat = (r * Math.cos(t)) / 111.32
  const dLng = (r * Math.sin(t)) / (111.32 * Math.cos((c.lat * Math.PI) / 180))
  return { lat: c.lat + dLat, lng: c.lng + dLng }
}
