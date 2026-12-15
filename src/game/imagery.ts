// Street-level photos from Mapillary (free, needs a client token from
// https://www.mapillary.com/dashboard/developers).
import { PbfReader } from 'pbf'
import { VectorTile } from '@mapbox/vector-tile'
import type { LatLng } from './types'

const TOKEN_STORAGE = 'tgb:mapillaryToken'
const GRAPH = 'https://graph.mapillary.com'

export const tokenFromBuild = () => Boolean((import.meta.env.VITE_MAPILLARY_TOKEN as string | undefined)?.trim())

export function getToken(): string {
  return (
    (import.meta.env.VITE_MAPILLARY_TOKEN as string | undefined)?.trim() ||
    localStorage.getItem(TOKEN_STORAGE) ||
    ''
  )
}

export function setToken(token: string) {
  if (token.trim()) localStorage.setItem(TOKEN_STORAGE, token.trim())
  else localStorage.removeItem(TOKEN_STORAGE)
}

let ready = false
export const imageryReady = () => ready

export type ImageryStatus = 'ok' | 'none' | 'invalid' | 'noAccess'

/** Checks the token once at startup. 'none' and 'invalid' both mean demo mode. */
export async function initImagery(): Promise<ImageryStatus> {
  const token = getToken()
  if (!token) return 'none'
  try {
    const res = await fetch(`${GRAPH}/images?${new URLSearchParams({
      access_token: token,
      fields: 'id',
      limit: '1',
      bbox: '-0.13,51.50,-0.12,51.51',
    })}`)
    if (res.status >= 400 && res.status < 500) return 'invalid'
    // A token can be valid but still not allowed to read photo data (the
    // viewer then stays black). Look up one photo from central London to check.
    const probe = await sequencesNear({ lat: 51.505, lng: -0.125 }, 13)
    if (probe.length && !(await imagePosition(probe[0].imageId))) return 'noAccess'
    ready = true // network hiccups shouldn't force demo mode
    return 'ok'
  } catch {
    ready = true
    return 'ok'
  }
}

export interface FoundImage extends LatLng {
  id: string
  isPano: boolean
}

function tileFor(p: LatLng, z: number) {
  const n = 2 ** z
  const x = Math.floor(((p.lng + 180) / 360) * n)
  const r = (p.lat * Math.PI) / 180
  const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)
  return { x: Math.min(n - 1, Math.max(0, x)), y: Math.min(n - 1, Math.max(0, y)) }
}

interface SequenceHit {
  imageId: string
  isPano: boolean
  /** first point of the sequence, used if the image lookup fails */
  start: LatLng
}

/**
 * Mapillary's coverage tiles list every photo sequence (a drive or walk) in
 * the tile, each with one representative image. Their image search API
 * returns nothing for most areas, so the tiles are the reliable way in.
 */
async function sequencesNear(p: LatLng, z: number): Promise<SequenceHit[]> {
  const { x, y } = tileFor(p, z)
  const res = await fetch(
    `https://tiles.mapillary.com/maps/vtp/mly1_public/2/${z}/${x}/${y}?access_token=${encodeURIComponent(getToken())}`,
  )
  if (!res.ok) return []
  const buf = new Uint8Array(await res.arrayBuffer())
  if (!buf.length) return []
  const layer = new VectorTile(new PbfReader(buf)).layers.sequence
  if (!layer) return []
  const hits: SequenceHit[] = []
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i)
    const imageId = f.properties.image_id
    if (!imageId) continue
    const geom = f.toGeoJSON(x, y, z).geometry
    const first =
      geom.type === 'LineString' ? geom.coordinates[0]
      : geom.type === 'MultiLineString' ? geom.coordinates[0][0]
      : geom.type === 'Point' ? geom.coordinates
      : null
    if (!first) continue
    hits.push({ imageId: String(imageId), isPano: Boolean(f.properties.is_pano), start: { lng: first[0], lat: first[1] } })
  }
  return hits
}

async function imagePosition(id: string): Promise<LatLng | null> {
  try {
    const res = await fetch(
      `https://graph.mapillary.com/${id}?${new URLSearchParams({ access_token: getToken(), fields: 'computed_geometry,geometry' })}`,
    )
    if (!res.ok) return null
    const d = (await res.json()) as {
      computed_geometry?: { coordinates: [number, number] }
      geometry?: { coordinates: [number, number] }
    }
    const c = (d.computed_geometry ?? d.geometry)?.coordinates
    return c ? { lng: c[0], lat: c[1] } : null
  } catch {
    return null
  }
}

/**
 * Finds a photo in the map tile around `p` (zoom 13 is ~5 km wide, 11 is
 * ~20 km), preferring 360° panoramas, which are much nicer to play.
 */
export async function findImage(p: LatLng, zoom: number): Promise<FoundImage | null> {
  const hits = await sequencesNear(p, zoom)
  if (!hits.length) return null
  const panos = hits.filter((h) => h.isPano)
  const pool = panos.length ? panos : hits
  const hit = pool[Math.floor(Math.random() * pool.length)]
  const pos = (await imagePosition(hit.imageId)) ?? hit.start
  return { id: hit.imageId, isPano: hit.isPano, ...pos }
}

export interface Place {
  label: string
  countryCode: string
}

/** Human-readable place name for the answer (free, keyless reverse geocoder). */
export async function placeName(p: LatLng): Promise<Place | null> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lng}&localityLanguage=en`,
    )
    if (!res.ok) return null
    const d = (await res.json()) as {
      city?: string
      locality?: string
      principalSubdivision?: string
      countryName?: string
      countryCode?: string
    }
    const parts = [d.city || d.locality, d.principalSubdivision, d.countryName]
      .map((s) => s?.trim())
      .filter((s, i, a): s is string => Boolean(s) && a.indexOf(s) === i)
    if (!parts.length) return null
    return { label: parts.join(', '), countryCode: d.countryCode ?? '' }
  } catch {
    return null
  }
}
