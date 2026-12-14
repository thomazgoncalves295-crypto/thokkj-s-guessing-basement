const KEY_STORAGE = 'tgb:gmapsKey'

export function getApiKey(): string {
  return (import.meta.env.VITE_GMAPS_KEY as string | undefined)?.trim() || localStorage.getItem(KEY_STORAGE) || ''
}

export const keyFromBuild = () => Boolean((import.meta.env.VITE_GMAPS_KEY as string | undefined)?.trim())

export function setApiKey(key: string) {
  if (key) localStorage.setItem(KEY_STORAGE, key.trim())
  else localStorage.removeItem(KEY_STORAGE)
}

let loading: Promise<boolean> | null = null
let ready = false

/** Loads the Maps JS API. Resolves false (demo mode) when there is no key or it fails. */
export function loadGoogle(): Promise<boolean> {
  if (loading) return loading
  const key = getApiKey()
  if (!key) return (loading = Promise.resolve(false))
  loading = new Promise<boolean>((resolve) => {
    const w = window as unknown as Record<string, unknown>
    w.__tgbMapsReady = () => {
      ready = true
      resolve(true)
    }
    // Google calls this global when the key is invalid / not allowed for this site.
    w.gm_authFailure = () => {
      ready = false
      authFailed = true
      resolve(false)
      for (const l of authListeners) l()
    }
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__tgbMapsReady`
    s.async = true
    s.onerror = () => resolve(false)
    document.head.appendChild(s)
  })
  return loading
}

export let authFailed = false
const authListeners = new Set<() => void>()
export function onAuthFailure(cb: () => void) {
  authListeners.add(cb)
  return () => authListeners.delete(cb)
}

export const googleReady = () => ready && !authFailed
