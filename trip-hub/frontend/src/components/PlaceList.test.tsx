import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Place } from '../api/imports'
import type { Leg } from '../api/transport'
import { dayColor } from '../dayColors'
import PlaceList from './PlaceList'

const base: Place = {
  id: 1,
  name: 'Central Station',
  lat: null,
  lng: null,
  status: 'needs_review',
  day: 1,
  day_conflict: false,
  candidates: [
    { provider_id: 'syd', display_name: 'Central Station, Sydney', lat: -33.88, lng: 151.21 },
    { provider_id: 'ams', display_name: 'Central Station, Amsterdam', lat: 52.38, lng: 4.9 },
  ],
  provenance: [{ source_id: 'a', name: 'Central Station', day: 1 }],
}

const stop = (id: number, name: string, day: number): Place =>
  ({ ...base, id, name, day, status: 'ok', lat: 48.85, lng: 2.35, candidates: [] })
const leg = (from: number, to: number, mode: string | null, seconds: number): Leg => ({
  from_place_id: from, to_place_id: to, recommended: mode, rationale: '',
  options: [{ mode: mode ?? 'walk', distance_m: 1000, duration_s: seconds, cost: 0, cost_high: null, currency: 'EUR', approximate: false }],
})

describe('PlaceList', () => {
  it('labels each leg with its recommended mode and time, in itinerary order', () => {
    const places = [stop(1, 'Eiffel Tower', 1), stop(2, 'Louvre', 1), stop(3, 'Notre-Dame', 1), stop(4, 'Versailles', 2), stop(5, 'Trianon', 2)]
    // Out of order on purpose; 3→4 crosses a day and 4→5 has no recommendation, so neither shows.
    const legs = [leg(2, 3, 'walk', 900), leg(1, 2, 'cycle', 540), leg(3, 4, 'drive', 2400), leg(4, 5, null, 60)]
    render(<PlaceList places={places} legs={legs} onResolve={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getAllByText(/ · \d+ min$/).map((n) => n.textContent)).toEqual([
      'To Louvre: cycle · 9 min',
      'To Notre-Dame: walk · 15 min',
    ])
  })

  it('shows no leg labels when there are no legs', () => {
    render(<PlaceList places={[stop(1, 'Eiffel Tower', 1), stop(2, 'Louvre', 1)]} onResolve={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.queryAllByText(/ · \d+ min$/)).toEqual([])
  })

  it('reports which candidate the user picked', async () => {
    const onResolve = vi.fn()
    render(<PlaceList places={[base]} onResolve={onResolve} onDelete={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Central Station, Amsterdam' }))

    expect(onResolve).toHaveBeenCalledWith(1, 'ams')
  })

  it('groups by day and hides candidates once resolved', () => {
    const resolved: Place = { ...base, status: 'ok', lat: 1, lng: 1 }
    const later: Place = { ...resolved, id: 2, name: 'Louvre', day: 2 }
    render(<PlaceList places={[resolved, later]} onResolve={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Day 1' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Day 2' })).toBeInTheDocument()
    expect(screen.queryByText('Which one did you mean?')).not.toBeInTheDocument()
  })

  it('draws each day as a line in its map colour with places as ordered stops', () => {
    const ok: Place = { ...base, status: 'ok', lat: 1, lng: 1 }
    render(<PlaceList
      places={[{ ...ok, id: 1, name: 'Louvre' }, { ...ok, id: 2, name: 'Orsay' }, { ...ok, id: 3, name: 'Eiffel', day: 2 }]}
      onResolve={vi.fn()} onDelete={vi.fn()}
    />)

    const day1 = screen.getByRole('region', { name: 'Day 1' })
    expect(day1).toHaveStyle({ '--line': dayColor(1) })
    expect(screen.getByRole('region', { name: 'Day 2' })).toHaveStyle({ '--line': dayColor(2) })
    const stops = within(day1).getByRole('list')
    expect(stops.tagName).toBe('OL')
    expect(within(stops).getAllByRole('listitem').map((li) => li.querySelector('strong')?.textContent))
      .toEqual(['Louvre', 'Orsay'])
  })

  it('warns when sources disagree about the day', () => {
    render(<PlaceList places={[{ ...base, day_conflict: true }]} onResolve={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/sources disagree/)).toBeInTheDocument()
  })
})
