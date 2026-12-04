import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Map } from 'leaflet'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Place } from '../api/imports'
import type { Trip } from '../api/trips'
import TripMap from './TripMap'

afterEach(cleanup)

const place = (over: Partial<Place>): Place => ({
  id: 1,
  name: 'Louvre',
  lat: 48.86,
  lng: 2.33,
  status: 'ok',
  day: 1,
  day_conflict: false,
  candidates: [],
  provenance: [],
  ...over,
})

describe('TripMap', () => {
  it('zooms in on wheel up and out on wheel down over the map', async () => {
    const fitBounds = vi.spyOn(Map.prototype, 'fitBounds')
    render(<TripMap places={[place({})]} />)
    const map = fitBounds.mock.contexts[0]
    fitBounds.mockRestore()
    if (!(map instanceof Map)) throw new Error('Expected a Leaflet map for the trip')
    const initialZoom = map.getZoom()

    fireEvent.wheel(map.getContainer(), { deltaY: -120 })
    await waitFor(() => expect(map.getZoom()).toBeGreaterThan(initialZoom))
    const zoomedIn = map.getZoom()

    fireEvent.wheel(map.getContainer(), { deltaY: 120 })
    await waitFor(() => expect(map.getZoom()).toBeLessThan(zoomedIn))
  })

  it('renders one marker per located place and flags the unlocated ones', () => {
    const { container } = render(
      <TripMap
        places={[
          place({ id: 1 }),
          place({ id: 2, name: 'Eiffel', day: 2 }),
          place({ id: 3, name: 'Lost', lat: null, lng: null, status: 'not_found' }),
        ]}
      />,
    )
    expect(container.querySelectorAll('path.leaflet-interactive')).toHaveLength(2)
    expect(screen.getByText(/1 place\(s\) have no location/)).toBeTruthy()
  })

  it('colours by day and distinguishes flagged places', () => {
    const { container } = render(
      <TripMap places={[place({ id: 1 }), place({ id: 2, status: 'needs_review', day: 2 })]} />,
    )
    const paths = container.querySelectorAll('path.leaflet-interactive')
    expect(paths[0].getAttribute('fill')).not.toBe(paths[1].getAttribute('fill'))
    expect(paths[0].getAttribute('stroke')).toBe('#ffffff')
    expect(paths[1].getAttribute('stroke')).toBe('#d64545') // flagged ring matches the Plan list's red dashed ring
  })

  const trip: Trip = {
    id: 7, name: 'SG', region: 'Singapore', start_date: null, end_date: null,
    home_currency: 'SGD', created_at: '2026-12-03T00:00:00Z',
  }
  const bounds = { south: 1.13, north: 1.47, west: 103.6, east: 104.1 }

  it("frames the trip's country when no place is located", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(bounds), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const fitBounds = vi.spyOn(Map.prototype, 'fitBounds')
    render(<TripMap places={[]} trip={trip} />)
    await waitFor(() => expect(fitBounds).toHaveBeenCalledWith([[1.13, 103.6], [1.47, 104.1]]))
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/trips/7/country-bounds'), expect.anything())
    fitBounds.mockRestore()
    vi.unstubAllGlobals()
  })

  it('fits the places, not the country, once places are located', () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(bounds), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<TripMap places={[place({})]} trip={trip} />)
    expect(fetchMock).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it.each([
    ['no box', () => new Response('null', { status: 200 })],
    ['a failed lookup', () => new Response('{}', { status: 503 })],
  ])('keeps the world view without an error for %s', async (_case, reply) => {
    const fetchMock = vi.fn(async () => reply())
    vi.stubGlobal('fetch', fetchMock)
    const fitBounds = vi.spyOn(Map.prototype, 'fitBounds')
    render(<TripMap places={[]} trip={trip} />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(fitBounds).not.toHaveBeenCalled()
    expect(screen.queryByRole('alert')).toBeNull()
    fitBounds.mockRestore()
    vi.unstubAllGlobals()
  })
})