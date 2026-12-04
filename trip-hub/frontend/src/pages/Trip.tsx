import { useEffect, useState, type ReactNode } from 'react'
import type { Place } from '../api/imports'
import type { Leg } from '../api/transport'
import type { Trip as TripType } from '../api/trips'
import GettingAround from '../components/GettingAround'
import RoutePlanner, { type RouteSelection } from '../components/RoutePlanner'
import TripMap from '../components/TripMap'
import Bookings from './Bookings'
import Expenses from './Expenses'
import Import from './Import'
import Runs from './Runs'

const TABS = [['plan', 'Plan'], ['bookings', 'Bookings'], ['expenses', 'Expenses'], ['ai-runs', 'AI runs']] as const
type Tab = typeof TABS[number][0]
const tabInHash = () => TABS.find(([id]) => window.location.hash === `#${id}`)?.[0]

export default function Trip({ trip }: { trip: TripType }) {
  // Lifting state up: Import owns the place list and reports changes so the map stays in sync.
  const [places, setPlaces] = useState<Place[]>([])
  // Itinerary legs from Getting around, valid only for the place list they were loaded for.
  const [itinerary, setItinerary] = useState<{ placesKey: string; legs: Leg[] } | null>(null)
  const [runVersion, setRunVersion] = useState(0)
  const [bookingVersion, setBookingVersion] = useState(0)
  const [selection, setSelection] = useState<{
    tripId: number; places: Place[]; route: RouteSelection
  } | null>(null)
  const [tab, setTab] = useState<Tab>(() => tabInHash() ?? 'plan')
  useEffect(() => {
    // Only tab hashes switch tabs; other anchors (skip link, #trips, #transport) must keep working.
    // An empty hash (Back to the entry page) means Plan, as on load.
    const follow = () => { const id = tabInHash() ?? (window.location.hash ? undefined : 'plan'); if (id) setTab(id) }
    window.addEventListener('hashchange', follow)
    window.addEventListener('popstate', follow)
    return () => {
      window.removeEventListener('hashchange', follow)
      window.removeEventListener('popstate', follow)
    }
  }, [])
  const activeRoute = selection?.tripId === trip.id && selection.places === places ? selection.route : null
  const reviewCount = places.filter((p) => p.status !== 'ok' || p.day_conflict).length
  // Remount transport when its inputs change so old legs never appear under a new route.
  const placesKey = JSON.stringify([trip.id, places.map(p => [p.id, p.lat, p.lng, p.day])])
  const transportKey = JSON.stringify([placesKey, activeRoute])

  function openTab(id: Tab) {
    setTab(id)
    // pushState, not location.hash: the hash names a tab, so the page must not jump to a same-id section.
    history.pushState(null, '', `#${id}`)
  }

  // Panels stay mounted (hidden) so switching tabs keeps drafts and fetched data.
  const panel = (id: Tab, children: ReactNode) => (
    <div className="trip-panel" role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={tab !== id} tabIndex={0}>
      {children}
    </div>
  )

  return (
    <>
      <div className="trip-summary" aria-label="Trip overview">
        <p><strong>{places.length}</strong> places collected</p>
        <p><strong>{places.filter((p) => p.lat !== null && p.lng !== null).length}</strong> on the map</p>
        <p className={reviewCount > 0 ? 'review-count' : undefined}><strong>{reviewCount}</strong> to review</p>
      </div>
      <div
        className="trip-tabs" role="tablist" aria-label="Trip sections"
        onKeyDown={e => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
          if (!step) return
          const i = (TABS.findIndex(([id]) => id === tab) + step + TABS.length) % TABS.length
          openTab(TABS[i][0])
          document.getElementById(`tab-${TABS[i][0]}`)?.focus()
        }}
      >
        {TABS.map(([id, label]) => (
          <button
            key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`}
            aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => openTab(id)}
          >{label}</button>
        ))}
      </div>
      {panel('plan', <>
        <div className="trip-planning-grid">
          <div className="plan-column">
            <Import
              trip={trip} onPlacesChange={setPlaces}
              legs={itinerary?.placesKey === placesKey ? itinerary.legs : []}
              onImported={() => setRunVersion(n => n + 1)}
            />
            <RoutePlanner
              tripId={trip.id} places={places} selectedRoute={activeRoute}
              onRouteSelect={route => setSelection(route ? { tripId: trip.id, places, route } : null)}
            />
            <section id="transport" className="transport-section" aria-label="Getting around" tabIndex={-1}>
              {activeRoute && (
                <div className="form-actions">
                  <button type="button" className="secondary" onClick={() => setSelection(null)}>Use itinerary order</button>
                </div>
              )}
              <GettingAround key={transportKey} tripId={trip.id} places={places} route={activeRoute}
                onLegs={legs => setItinerary({ placesKey, legs })}
              />
            </section>
          </div>
          {/* Leaflet measures a hidden container as 0x0, so the map mounts only while Plan is open. */}
          {tab === 'plan' && (
            <section id="trip-map" className="panel map-panel" aria-labelledby="map-title" tabIndex={-1}>
              <div className="section-heading">
                <div><h2 id="map-title">Places on the map</h2></div>
              </div>
              <TripMap places={places} trip={trip} />
              <p className="map-help">Select a marker for details. Dashed rings mark places that need attention.</p>
            </section>
          )}
        </div>
      </>)}
      {panel('bookings', <Bookings trip={trip} onChanged={() => setBookingVersion(n => n + 1)} />)}
      {panel('expenses', <Expenses trip={trip} bookingVersion={bookingVersion} />)}
      {panel('ai-runs', <Runs key={`${trip.id}-${runVersion}`} tripId={trip.id} />)}
    </>
  )
}
