import { useEffect, useState, type FormEvent } from 'react'
import {
  deletePlace,
  importSources,
  listPlaces,
  resolvePlace,
  type ImportedPlace,
  type ImportRun,
  type Place,
} from '../api/imports'
import type { Leg } from '../api/transport'
import type { Trip } from '../api/trips'
import PlaceList from '../components/PlaceList'

// Re-imported places replace their saved copy in place; only new places are appended.
function applyImported(current: Place[], imported: ImportedPlace[]): Place[] {
  const updates = new Map(imported.filter((p) => p.outcome === 'existing').map((p) => [p.id, p]))
  const added = imported.filter((p) => p.outcome === 'new')
  return [...current.map((p) => updates.get(p.id) ?? p), ...added]
}

const countOutcome = (imported: ImportedPlace[], outcome: ImportedPlace['outcome']) =>
  imported.filter((p) => p.outcome === outcome).length

export default function Import({
  trip,
  onPlacesChange,
  onImported,
  legs,
}: {
  trip: Trip
  legs?: Leg[]
  onPlacesChange?: (places: Place[]) => void
  onImported?: () => void
}) {
  const [places, setPlaces] = useState<Place[]>([])

  // Tell the parent (the map) whenever our list changes.
  useEffect(() => {
    onPlacesChange?.(places)
  }, [places, onPlacesChange])
  // An array of strings: one text box per pasted source. Controlled inputs, as in Trips.
  const [sources, setSources] = useState<string[]>([''])
  const [run, setRun] = useState<ImportRun | null>(null)
  const [lastImported, setLastImported] = useState<ImportedPlace[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  // A trip with no places has nothing else to show, so the form is its content.
  const showForm = formOpen || places.length === 0

  // Re-run whenever the selected trip changes: the dependency array lists what the effect reads.
  useEffect(() => {
    listPlaces(trip.id)
      .then(setPlaces)
      .catch(() => setError('Could not load places'))
  }, [trip.id])

  function updateSource(index: number, text: string) {
    setSources((current) => current.map((s, i) => (i === index ? text : s)))
  }

  async function handleImport(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const filled = sources.filter((s) => s.trim())
      const result = await importSources(
        trip.id,
        filled.map((text, i) => ({ label: `Source ${i + 1}`, text })),
      )
      setRun(result.run)
      onImported?.()
      setPlaces((current) => applyImported(current, result.places))
      setLastImported(result.places)
      setSources([''])
      setFormOpen(false)
    } catch {
      setError('Import failed. Is the API (and the LLM) running?')
    } finally {
      setBusy(false)
    }
  }

  async function handleResolve(placeId: number, providerId: string) {
    try {
      const updated = await resolvePlace(trip.id, placeId, providerId)
      setPlaces((current) => current.map((p) => (p.id === placeId ? updated : p)))
    } catch {
      setError('Could not save that choice')
    }
  }

  async function handleDelete(placeId: number) {
    try {
      await deletePlace(trip.id, placeId)
      setPlaces((current) => current.filter((p) => p.id !== placeId))
    } catch {
      setError('Could not remove the place')
    }
  }

  return (
    <section id="itinerary" className="panel itinerary-panel" aria-labelledby="itinerary-title" tabIndex={-1}>
      <div className="section-heading">
        <div>
          <h2 id="itinerary-title">Build your itinerary</h2>
          <p className="muted">Paste your ideas. We will find the places; you make the final call.</p>
        </div>
        {!showForm && <button type="button" onClick={() => setFormOpen(true)}>Add itinerary</button>}
      </div>
      {showForm && <form onSubmit={handleImport}>
        {sources.map((text, index) => (
          <div key={index}>
            <label>
              Source {index + 1}
              <textarea
                rows={5}
                value={text}
                onChange={(e) => updateSource(index, e.target.value)}
                placeholder="Paste an itinerary, notes or a table"
              />
            </label>
            {sources.length > 1 && (
              <button
                className="secondary"
                type="button"
                onClick={() => setSources((current) => current.filter((_, i) => i !== index))}
              >
                Remove source {index + 1}
              </button>
            )}
          </div>
        ))}
        <div className="form-actions">
        <button className="secondary" type="button" onClick={() => setSources((current) => [...current, ''])}>
          Add another source
        </button>
        <button type="submit" disabled={busy || sources.every((s) => !s.trim())}>
          {busy ? 'Importing…' : 'Import places'}
        </button>
        {places.length > 0 && (
          <button className="secondary" type="button" onClick={() => setFormOpen(false)}>Close</button>
        )}
        </div>
      </form>}

      {error && <p role="alert">{error}</p>}
      {busy && <p className="notice" role="status">Finding places and checking locations. A local model can take a few minutes.</p>}
      {run && (
        <p className="notice" role="status">
          Imported {run.places_count} places from {run.sources_count} sources:{' '}
          {countOutcome(lastImported, 'new')} new, {countOutcome(lastImported, 'existing')} already in trip.
          {run.failed_sources.length > 0 && ` Could not read: ${run.failed_sources.join(', ')}.`}{' '}
          <a href="#ai-runs">See the AI run</a>
        </p>
      )}
      <div className="itinerary-results">
        <PlaceList
          places={places}
          legs={legs}
          alreadyInTripIds={new Set(lastImported.filter((p) => p.outcome === 'existing').map((p) => p.id))}
          onResolve={handleResolve}
          onDelete={handleDelete}
        />
      </div>
    </section>
  )
}
