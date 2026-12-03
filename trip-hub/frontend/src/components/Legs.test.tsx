import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Place } from '../api/imports'
import type { Leg } from '../api/transport'
import Legs from './Legs'

afterEach(cleanup)

const place = (id: number, name: string): Place => ({
  id,
  name,
  lat: 0,
  lng: 0,
  status: 'ok',
  day: 1,
  day_conflict: false,
  candidates: [],
  provenance: [],
})

const leg: Leg = {
  from_place_id: 1,
  to_place_id: 2,
  recommended: 'walk',
  rationale: 'Short walk, free.',
  options: [
    { mode: 'walk', distance_m: 1200, duration_s: 900, cost: 0, cost_high: null, currency: 'USD', approximate: false },
    { mode: 'transit', distance_m: 1100, duration_s: 1500, cost: 1.6, cost_high: null, currency: 'USD', approximate: true },
  ],
}

describe('Legs', () => {
  it('shows stop names, options, recommendation and marks transit approximate', () => {
    render(<Legs places={[place(1, 'Louvre'), place(2, 'Eiffel')]} legs={[leg]} />)
    expect(screen.getByText(/Louvre → Eiffel/)).toBeTruthy()
    expect(screen.getByText(/Recommended: walk/)).toBeTruthy()
    expect(screen.getByText('walk: 1.2 km, 15 min, free')).toBeTruthy()
    expect(screen.getByText('transit: 1.1 km, 25 min, $1.60 (approximate)')).toBeTruthy()
    expect(screen.getByText(/Costs are estimates in USD\./)).toBeTruthy()
    expect(screen.queryByText(/Grab ranges/)).toBeNull()
  })

  it('formats costs and ranges in the legs currency and says which currency', () => {
    const sgd: Leg = {
      ...leg,
      options: [
        { mode: 'drive', distance_m: 5000, duration_s: 600, cost: 1.01, cost_high: null, currency: 'SGD', approximate: false },
        { mode: 'grab', distance_m: 5000, duration_s: 600, cost: 7, cost_high: 13, currency: 'SGD', approximate: true },
      ],
    }
    render(<Legs places={[place(1, 'Louvre'), place(2, 'Eiffel')]} legs={[sgd]} />)
    expect(screen.getByText(/^drive: 5\.0 km, 10 min, SGD\s1\.01$/)).toBeTruthy()
    expect(screen.getByText(/^grab: 5\.0 km, 10 min, SGD\s7–SGD\s13 \(approximate\)$/)).toBeTruthy()
    expect(screen.getByText(/Grab ranges exclude surge pricing, tolls, booking and airport fees\. Fares checked 2026-12-03\./)).toBeTruthy()
    expect(screen.getByText(/Costs are estimates in SGD\./)).toBeTruthy()
  })

  it('renders nothing without legs', () => {
    const { container } = render(<Legs places={[]} legs={[]} />)
    expect(container.textContent).toBe('')
  })
})
