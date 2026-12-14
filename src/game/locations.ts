import { distanceKm, jitter } from './geo'
import { CITIES, citiesIn, insideRegion, zonesIn, type City, type Zone } from './places'
import { googleReady } from './google'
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
  radius: number
  rural: boolean
  fallbackLabel: string
  /** appended to Google's address for city spots */
  country?: string
}

function candidate(settings: GameSettings): Candidate {
  const cities = citiesIn(settings.region)
  const zones = zonesIn(settings.region)
  const fromCity = (city: City): Candidate => ({
    point: jitter(city, city.radiusKm),
    radius: 800,
    rural: false,
    fallbackLabel: `${city.name}, ${city.country}`,
    country: city.country,
  })
  const fromZone = (zone: Zone, rural: boolean): Candidate => ({
    point: randomInBox(zone.bbox),
    radius: 25000,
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

let service: google.maps.StreetViewService | null = null

async function findPano(c: Candidate, settings: GameSettings): Promise<GameLocation | null> {
  service ??= new google.maps.StreetViewService()
  try {
    const { data } = await service.getPanorama({
      location: c.point,
      radius: c.radius,
      source: google.maps.StreetViewSource.OUTDOOR,
      preference: google.maps.StreetViewPreference.NEAREST,
    })
    const loc = data.location
    if (!loc?.latLng || !loc.pano) return null
    // Official Google coverage is linked to neighbours and credited to Google;
    // user-uploaded photospheres usually aren't.
    if (!data.links?.length) return null
    if (data.copyright && !/google/i.test(data.copyright)) return null
    const p = { lat: loc.latLng.lat(), lng: loc.latLng.lng() }
    if (c.rural && nearBigCity(p)) return null
    if (!insideRegion(settings.region, p)) return null
    const desc = loc.description?.trim()
    return {
      ...p,
      panoId: loc.pano,
      heading: Math.random() * 360,
      label: !desc ? c.fallbackLabel : c.country ? `${desc} · ${c.country}` : desc,
    }
  } catch {
    return null // ZERO_RESULTS etc.
  }
}

const MAX_ATTEMPTS = 80

async function oneLocation(settings: GameSettings, taken: GameLocation[]): Promise<GameLocation> {
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const c = candidate(settings)
    let loc: GameLocation | null
    if (googleReady()) {
      loc = await findPano(c, settings)
    } else {
      // Demo mode (no API key): no Street View, just a spot to guess.
      if ((c.rural && nearBigCity(c.point)) || !insideRegion(settings.region, c.point)) continue
      loc = { ...c.point, panoId: '', heading: 0, label: c.fallbackLabel }
    }
    if (loc && !taken.some((t) => distanceKm(t, loc) < 2)) {
      taken.push(loc)
      return loc
    }
  }
  throw new Error('Could not find enough Street View locations. Try another mode or region.')
}

export async function generateLocations(
  settings: GameSettings,
  onProgress: (done: number) => void,
): Promise<GameLocation[]> {
  const taken: GameLocation[] = []
  let done = 0
  // A few in parallel keeps loading fast without hammering the API.
  const out: GameLocation[] = new Array(settings.rounds)
  let next = 0
  const worker = async () => {
    while (next < settings.rounds) {
      const i = next++
      out[i] = await oneLocation(settings, taken)
      onProgress(++done)
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, settings.rounds) }, worker))
  return out
}
