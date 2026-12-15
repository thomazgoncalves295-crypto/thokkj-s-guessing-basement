import { useEffect, useRef, useState } from 'react'
import type { Viewer } from 'mapillary-js'
import { getToken } from '../game/imagery'

interface Props {
  /** Mapillary image id, '' in demo mode */
  panoId: string
  noMove: boolean
  /** bump to jump back to the starting photo */
  resetKey: number
}

// MapillaryJS is big, so it's only downloaded once a round starts.
const loadMapillary = () =>
  Promise.all([import('mapillary-js'), import('mapillary-js/dist/mapillary.css')]).then(([m]) => m)

export function StreetView({ panoId, noMove, resetKey }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const [failed, setFailed] = useState(false)
  const current = useRef(panoId)
  current.current = panoId
  const show = (v: Viewer, id: string) => {
    setFailed(false)
    v.moveTo(id).catch(() => setFailed(true))
  }

  // (Re)create the viewer when the movement rule changes.
  useEffect(() => {
    if (!el.current || !panoId) return
    let cancelled = false
    void loadMapillary().then(({ Viewer }) => {
      if (cancelled || !el.current) return
      viewer.current = new Viewer({
        accessToken: getToken(),
        container: el.current,
        // Mapillary's high-res tile endpoint currently rejects the viewer's
        // requests ("Param z must be a number"); whole images work fine.
        imageTiling: false,
        component: {
          cover: false,
          // no minimap/markers/tags that could give the place away
          marker: false,
          popup: false,
          slider: false,
          spatial: false,
          tag: false,
          // movement
          direction: !noMove,
          sequence: !noMove,
          keyboard: !noMove,
          zoom: true,
          bearing: true,
          attribution: true,
        },
      })
      show(viewer.current, current.current)
    })
    return () => {
      cancelled = true
      viewer.current?.remove()
      viewer.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noMove, Boolean(panoId)])

  // New round or "return to start": move to the round's photo.
  useEffect(() => {
    if (panoId && viewer.current) show(viewer.current, panoId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panoId, resetKey])

  if (!panoId) {
    return (
      <div className="streetview demo">
        <div>
          <div className="demo-title">Demo mode</div>
          <p>There is no working Mapillary token, so there are no street photos to look at.</p>
          <p>The rest of the game works: place a guess and see how it scores.</p>
        </div>
      </div>
    )
  }
  return (
    <>
      {/* MapillaryJS restyles its container, so give it its own box inside ours */}
      <div className="streetview">
        <div ref={el} className="streetview-inner" />
      </div>
      {failed && <div className="waiting-banner">Couldn't load this photo. Guess anyway!</div>}
    </>
  )
}
