import type { Place } from '../api/imports'
import type { Leg, TransportOption } from '../api/transport'

function formatOption(o: TransportOption): string {
  const km = (o.distance_m / 1000).toFixed(1)
  const minutes = Math.round(o.duration_s / 60)
  const money = new Intl.NumberFormat('en', { style: 'currency', currency: o.currency })
  // Fare ranges are rough, so whole units only.
  const whole = new Intl.NumberFormat('en', { style: 'currency', currency: o.currency, maximumFractionDigits: 0 })
  const cost = o.cost === 0 ? 'free'
    : o.cost_high === null ? money.format(o.cost) : `${whole.format(o.cost)}–${whole.format(o.cost_high)}`
  return `${o.mode}: ${km} km, ${minutes} min, ${cost}${o.approximate ? ' (approximate)' : ''}`
}

export default function Legs({
  places, legs, description = 'Compare the journey between stops.',
}: { places: Place[]; legs: Leg[]; description?: string }) {
  // Look places up by id so each leg can show names instead of numbers.
  const nameById = new Map(places.map((p) => [p.id, p.name]))

  if (legs.length === 0) return null
  // The API prices every option in one currency: the trip's, or USD when it has no rate.
  const allOptions = legs.flatMap((l) => l.options)
  const currency = allOptions[0]?.currency ?? 'USD'
  const hasGrab = allOptions.some((o) => o.mode === 'grab')
  return (
    <section className="panel">
      <div className="section-heading">
        <div><h2>Getting around</h2><p className="muted">{description} Costs are estimates in {currency}.</p></div>
      </div>
      {hasGrab && (
        <p className="muted">
          Grab ranges exclude surge pricing, tolls, booking and airport fees. Fares checked 2026-12-03.
        </p>
      )}
      <ol className="transport-list">
        {legs.map((leg) => (
          <li key={`${leg.from_place_id}-${leg.to_place_id}`}>
            <strong>
              {nameById.get(leg.from_place_id)} → {nameById.get(leg.to_place_id)}
            </strong>
            {leg.recommended && <p className="recommendation">Recommended: {leg.recommended}. {leg.rationale}</p>}
            {!leg.recommended && <p className="muted">{leg.rationale}</p>}
            <ul className="transport-options">
              {leg.options.map((o) => (
                <li key={o.mode} data-recommended={o.mode === leg.recommended}>{formatOption(o)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
