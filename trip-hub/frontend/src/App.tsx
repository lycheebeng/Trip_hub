import { useEffect, useState } from 'react'
import './App.css'
import TripPage from './pages/Trip'
import Trips from './pages/Trips'
import type { Trip } from './api/trips'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

type ApiStatus = 'checking' | 'ok' | 'down'

function App() {
  // useState holds a value React remembers between renders; changing it re-renders the UI.
  const [status, setStatus] = useState<ApiStatus>('checking')
  // Lifting state up: App owns the selected trip so sibling pages can share it.
  const [selected, setSelected] = useState<Trip | null>(null)

  // useEffect runs after the first render, which is the right place to fetch data.
  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => setStatus(res.ok ? 'ok' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <>
      <a className="skip-link" href="#workspace">Skip to workspace</a>
      <header className="app-header">
        <div className="brand">
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" />
            <path d="m21 10-3 9-7 3 3-9 7-3Z" fill="currentColor" />
            <circle cx="16" cy="16" r="2" fill="white" />
          </svg>
          Trip Hub
        </div>
        <nav aria-label="Main navigation">
          <a href="#trips">Your trips</a>
          <a href="#workspace">Workspace</a>
        </nav>
        <p className="connection-status" data-status={status} role="status">
          {status === 'ok' ? 'API connected' : status === 'down' ? 'API unavailable' : 'Connecting to API...'}
        </p>
      </header>
      <div className="app-layout">
        <aside className="trip-sidebar" aria-label="Trip library">
          <Trips
            onSelect={setSelected}
            selectedId={selected?.id}
            onDeleted={(id) => setSelected((current) => current?.id === id ? null : current)}
          />
        </aside>
        <main id="workspace" className="workspace" tabIndex={-1}>
          <div className="workspace-heading">
            <h1>{selected?.name ?? 'Your plans, all together.'}</h1>
            <p className="muted">
              {selected
                ? `${selected.region || 'Your next adventure'} / ${selected.home_currency} home currency`
                : 'Bring your itinerary, places and travel details into one thoughtful little workspace.'}
            </p>
          </div>
          {selected ? <TripPage key={selected.id} trip={selected} /> : (
            <section className="panel welcome-panel" aria-label="Get started">
              <p>Open a trip from your library, or create one. Then turn scattered notes into places you can explore.</p>
              <a className="button-link" href="#trip-name">Create a trip</a>
            </section>
          )}
        </main>
      </div>
    </>
  )
}

export default App
