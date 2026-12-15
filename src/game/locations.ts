import { distanceKm, jitter } from './geo'
import { CITIES, citiesIn, insideRegion, zonesIn, type City, type Zone } from './places'
import { findImage, imageryReady, placeName } from './imagery'
import type { GameLocation, GameSettings, LatLng } from './types'

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

function pickWeighted(zones: Zone[]): Zone {
  const total = zones.reduce((s, z) => s + z.weight, 0)
  let r = Math.random() * total
  for (const z of zones) {
    r -= z.weight
    if (r <= 0) return z
  }
  return zones[zones.length - 1]
}

function randomInBox([s, w, n, e]: Zone['bbox']): LatLng {
  // uniform in latitude band area, good enough at these sizes
  return { lat: s + Math.random() * (n - s), lng: w + Math.random() * (e - w) }
}

function nearBigCity(p: LatLng): boolean {
  return CITIES.some((c) => distanceKm(p, c) < Math.max(20, c.radiusKm * 3))
}

interface Candidate {
  point: LatLng
  /** map-tile zoom to search for photos: 13 is ~5 km wide, 11 ~20 km */
  zoom: number
  rural: boolean
  fallbackLabel: string
}

function candidate(settings: GameSettings): Candidate {
  const cities = citiesIn(settings.region)
  const zones = zonesIn(settings.region)
  const fromCity = (city: City): Candidate => ({
    point: jitter(city, city.radiusKm),
    zoom: 13,
    rural: false,
    fallbackLabel: `${city.name}, ${city.country}`,
  })
  const fromZone = (zone: Zone, rural: boolean): Candidate => ({
    point: randomInBox(zone.bbox),
    zoom: 11,
    rural,
    fallbackLabel: zone.country,
  })
  switch (settings.mode) {
    case 'cities':
      return fromCity(pick(cities))
    case 'rural':
      return fromZone(pickWeighted(zones), true)
    default:
      return Math.random() < 0.3 ? fromCity(pick(cities)) : fromZone(pickWeighted(zones), false)
  }
}

async function findLocation(c: Candidate, settings: GameSettings): Promise<GameLocation | null> {
  // Cheap checks first, so we don't spend API calls on spots we'd reject anyway.
  if ((c.rural && nearBigCity(c.point)) || !insideRegion(settings.region, c.point)) return null

  if (!imageryReady()) {
    // Demo mode (no Mapillary token): no photos, just a spot to guess.
    return { ...c.point, panoId: '', heading: 0, label: c.fallbackLabel }
  }

  const img = await findImage(c.point, c.zoom)
  if (!img) return null
  if (c.rural && nearBigCity(img)) return null
  if (!insideRegion(settings.region, img)) return null
  const place = await placeName(img)
  if (settings.region === 'brazil' && place?.countryCode && place.countryCode !== 'BR') return null
  return {
    lat: img.lat,
    lng: img.lng,
    panoId: img.id,
    heading: 0,
    label: place?.label ?? c.fallbackLabel,
  }
}

const MAX_ATTEMPTS = 60

async function oneLocation(settings: GameSettings, taken: GameLocation[]): Promise<GameLocation> {
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const loc = await findLocation(candidate(settings), settings).catch(() => null)
    if (loc && !taken.some((t) => distanceKm(t, loc) < 2)) {
      taken.push(loc)
      return loc
    }
  }
  throw new Error('Could not find enough street photos for these settings. Try another mode or region.')
}

export async function generateLocations(
  settings: GameSettings,
  onProgress: (done: number) => void,
): Promise<GameLocation[]> {
  const taken: GameLocation[] = []
  let done = 0
  const out: GameLocation[] = new Array(settings.rounds)
  let next = 0
  const worker = async () => {
    while (next < settings.rounds) {
      const i = next++
      out[i] = await oneLocation(settings, taken)
      onProgress(++done)
    }
  }
  // A few searches in parallel keeps loading quick.
  await Promise.all(Array.from({ length: Math.min(5, settings.rounds) }, worker))
  return out
}
