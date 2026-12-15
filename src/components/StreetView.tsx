import { useEffect, useRef } from 'react'

interface Props {
  panoId: string
  heading: number
  noMove: boolean
  /** bump to jump back to the starting spot */
  resetKey: number
}

export function StreetView({ panoId, heading, noMove, resetKey }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const pano = useRef<google.maps.StreetViewPanorama | null>(null)

  useEffect(() => {
    if (!el.current || !panoId) return
    const options: google.maps.StreetViewPanoramaOptions = {
      pano: panoId,
      pov: { heading, pitch: 0 },
      zoom: 0,
      addressControl: false,
      showRoadLabels: false,
      fullscreenControl: false,
      enableCloseButton: false,
      motionTracking: false,
      motionTrackingControl: false,
      linksControl: !noMove,
      clickToGo: !noMove,
      panControl: true,
      zoomControl: true,
      // keep Google's controls clear of the guess map (bottom right) and HUD (top right)
      panControlOptions: { position: google.maps.ControlPosition.LEFT_CENTER },
      zoomControlOptions: { position: google.maps.ControlPosition.LEFT_CENTER },
    }
    if (!pano.current) pano.current = new google.maps.StreetViewPanorama(el.current, options)
    else pano.current.setOptions(options)
    pano.current.setPano(panoId)
    pano.current.setPov({ heading, pitch: 0 })
    pano.current.setZoom(0)
  }, [panoId, heading, noMove, resetKey])

  if (!panoId) {
    return (
      <div className="streetview demo">
        <div>
          <div className="demo-title">Demo mode</div>
          <p>No Google Maps key is set up, so there's no Street View to look at.</p>
          <p>The rest of the game works: place a guess and see how it scores.</p>
        </div>
      </div>
    )
  }
  return <div ref={el} className="streetview" />
}
