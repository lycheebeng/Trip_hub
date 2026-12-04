import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Trips from './Trips'

const existing = {
  id: 1,
  name: 'Japan 2027',
  region: 'Japan',
  start_date: null,
  end_date: null,
  home_currency: 'MYR',
  created_at: '2026-11-27T00:00:00Z',
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => handler(url, init)))
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

afterEach(() => vi.unstubAllGlobals())

describe('Trips', () => {
  it('shows loading rather than a false empty state while fetching trips', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(<Trips />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading your trips')
    expect(screen.queryByText('No trips yet.')).not.toBeInTheDocument()
  })

  it('lists trips from the API', async () => {
    mockFetch(() => json([existing]))
    render(<Trips />)
    expect(await screen.findByText(/^Japan 2027/)).toBeInTheDocument()
  })

  it('adds a trip through the form', async () => {
    mockFetch((_url, init) =>
      init?.method === 'POST' ? json({ ...existing, id: 2, name: 'Paris' }, 201) : json([]),
    )
    render(<Trips />)
    await screen.findByText('No trips yet.')

    await userEvent.type(screen.getByLabelText('Name'), 'Paris')
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }))

    expect(await screen.findByText(/^Paris/)).toBeInTheDocument()
  })

  it('suggests countries and fills in the currency when one has a rate', async () => {
    mockFetch(() => json([]))
    render(<Trips />)
    await screen.findByText('No trips yet.')
    const country = screen.getByLabelText('Country') as HTMLInputElement
    const currency = screen.getByLabelText('Currency')
    expect(country.list?.querySelector('option[value="Japan"]')).not.toBeNull()
    expect(country.list?.querySelector('option[value="Singapore"]')).not.toBeNull()

    await userEvent.type(country, 'Singapore')
    expect(currency).toHaveValue('SGD')
    await userEvent.clear(country)
    await userEvent.type(country, 'france')
    expect(currency).toHaveValue('EUR')
    await userEvent.clear(country)
    await userEvent.type(country, 'Vietnam')
    expect(currency).toHaveValue('EUR')

    await userEvent.clear(currency)
    await userEvent.type(currency, 'VND')
    expect(currency).toHaveValue('VND')
  })

  it('submits free text in the Country field as the region', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? json({ ...existing, id: 3, name: 'Paris', region: 'Paris, France' }, 201) : json([]))
    vi.stubGlobal('fetch', fetchMock)
    render(<Trips />)
    await screen.findByText('No trips yet.')
    await userEvent.type(screen.getByLabelText('Name'), 'Paris')
    await userEvent.type(screen.getByLabelText('Country'), 'Paris, France')
    await userEvent.click(screen.getByRole('button', { name: 'Add trip' }))
    await screen.findByRole('button', { name: 'Open Paris' })
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({ region: 'Paris, France', home_currency: 'USD' })
  })

  it('asks before deleting a trip and keeps it on cancel', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'DELETE' ? new Response(null, { status: 204 }) : json([existing]))
    vi.stubGlobal('fetch', fetchMock)
    render(<Trips />)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Japan 2027' }))

    expect(screen.getByRole('group', { name: 'Confirm deleting Japan 2027' }))
      .toHaveTextContent('places, bookings and expenses')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('group')).not.toBeInTheDocument()
    expect(screen.getByText(/^Japan 2027/)).toBeInTheDocument()
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
  })

  it('removes a trip after delete', async () => {
    const onDeleted = vi.fn()
    mockFetch((_url, init) =>
      init?.method === 'DELETE' ? new Response(null, { status: 204 }) : json([existing]),
    )
    render(<Trips onDeleted={onDeleted} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Japan 2027' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, delete trip' }))

    await waitFor(() => expect(screen.queryByText(/^Japan 2027/)).not.toBeInTheDocument())
    expect(onDeleted).toHaveBeenCalledWith(existing.id)
  })

  it('keeps the selected trip when deletion fails', async () => {
    const onDeleted = vi.fn()
    mockFetch((_url, init) => init?.method === 'DELETE' ? json({}, 500) : json([existing]))
    render(<Trips onDeleted={onDeleted} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Japan 2027' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, delete trip' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete trip')
    expect(screen.getByText(/^Japan 2027/)).toBeInTheDocument()
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
