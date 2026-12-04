import { useId, type CSSProperties } from 'react'
import type { Place } from '../api/imports'
import type { Leg } from '../api/transport'
import { dayColor } from '../dayColors'

type Props = {
  places: Place[]
  // Itinerary-order legs from Getting around; a stop shows the leg that leaves it.
  legs?: Leg[]
  // Places the latest import matched to an already saved place.
  alreadyInTripIds?: ReadonlySet<number>
  // The parent owns the data; this component only reports what the user did ("lifting state up").
  onResolve: (placeId: number, providerId: string) => void
  onDelete: (placeId: number) => void
}

// Group places by trip day, in the order the days first appear.
function groupByDay(places: Place[]): [number | null, Place[]][] {
  const groups = new Map<number | null, Place[]>()
  for (const place of places) groups.set(place.day, [...(groups.get(place.day) ?? []), place])
  return [...groups.entries()]
}

// "cycle · 9 min" for the recommended option, or null when the leg has no recommendation.
function legLabel(leg: Leg | undefined): string | null {
  const option = leg?.options.find((o) => o.mode === leg.recommended)
  return option ? `${option.mode} · ${Math.round(option.duration_s / 60)} min` : null
}

export default function PlaceList({ places, legs = [], alreadyInTripIds = new Set(), onResolve, onDelete }: Props) {
  const id = useId()
  const legByPair = new Map(legs.map((l) => [`${l.from_place_id}-${l.to_place_id}`, l]))
  if (places.length === 0) return <p className="empty-state">No places yet. Paste an itinerary above.</p>

  return (
    <div className="day-groups">
      {groupByDay(places).map(([day, group]) => (
        // Each day is a line in its map colour; its places are the stops along it.
        <section
          className="day-group" key={day ?? 'unscheduled'} aria-labelledby={`${id}-${day}`}
          style={{ '--line': dayColor(day) } as CSSProperties}
        >
          <h3 id={`${id}-${day}`}>{day === null ? 'Unscheduled' : `Day ${day}`}</h3>
          <ol className="place-list">
            {group.map((place, i) => {
              const next = group[i + 1]
              const label = next && legLabel(legByPair.get(`${place.id}-${next.id}`))
              return (
              <li className="place-item" key={place.id} data-flagged={place.status !== 'ok' || place.day_conflict}>
                <div className="place-heading">
                <strong>{place.name}</strong>
                <button className="quiet" aria-label={`Remove ${place.name}`} onClick={() => onDelete(place.id)}>Remove</button>
                </div>
                {alreadyInTripIds.has(place.id) && <span className="badge">Already in trip</span>}
                {place.provenance.length > 1 && <span className="muted">{place.provenance.length} sources</span>}
                {place.day_conflict && <p className="notice warning">Review needed: sources disagree on the day.</p>}
                {place.status === 'not_found' && <p className="notice warning" role="note">Could not find this place on the map.</p>}
                {place.status === 'needs_review' && (
                  <div className="candidate-choices" role="group" aria-label={`Choose location for ${place.name}`}>
                    <p className="notice warning">Which one did you mean?</p>
                    {place.candidates.map((c) => (
                      <button className="secondary" key={c.provider_id} onClick={() => onResolve(place.id, c.provider_id)}>
                        {c.display_name}
                      </button>
                    ))}
                  </div>
                )}
                {label && <p className="leg-label"><span className="sr-only">To {next.name}: </span>{label}</p>}
              </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
