import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Session } from './net/session'

export function useView(session: Session) {
  return useSyncExternalStore(session.subscribe, session.getView)
}

export function useNow(intervalMs = 250) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}
