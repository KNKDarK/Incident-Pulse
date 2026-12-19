import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { getIncidents, getStats } from './api/incidents'

vi.mock('./api/incidents', () => ({
  getIncidents: vi.fn(),
  getStats: vi.fn(),
  createIncident: vi.fn(),
}))

const incidents = [
  {
    _id: 'incident-1',
    title: 'Payments API outage',
    service: 'payments',
    severity: 'P1',
    status: 'Investigating',
    description: 'Elevated payment failures.',
    owner: 'Payments team',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: 'incident-2',
    title: 'Search latency',
    service: 'search',
    severity: 'P2',
    status: 'Identified',
    description: 'Search requests are delayed.',
    owner: 'Search team',
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    _id: 'incident-3',
    title: 'Billing recovery complete',
    service: 'billing',
    severity: 'P3',
    status: 'Resolved',
    description: 'Billing service has recovered.',
    owner: 'Billing team',
    createdAt: '2026-01-03T00:00:00.000Z',
  },
]

beforeEach(() => {
  getIncidents.mockImplementation(async (filters = {}) =>
    incidents.filter((incident) =>
      (!filters.q || [incident.title, incident.service, incident.owner]
        .some((value) => value.toLowerCase().includes(filters.q.toLowerCase()))) &&
      (!filters.status || incident.status === filters.status) &&
      (!filters.severity || incident.severity === filters.severity),
    ),
  )
  getStats.mockResolvedValue({
    total: 12,
    open: 8,
    activeP1: 2,
    byStatus: { Resolved: 4 },
  })
})

describe('Dashboard', () => {
  it('renders KPI counters and incident cards', async () => {
    render(<App />)

    await screen.findByText('Payments API outage')
    for (const [label, value] of [
      ['Total Incidents', '12'],
      ['Open Incidents', '8'],
      ['Active P1', '2'],
      ['Resolved', '4'],
    ]) {
      expect(within(screen.getByText(label, { selector: '.stat-card .muted' }).closest('.stat-card')).getByText(value))
        .toBeInTheDocument()
    }
    expect(screen.getByText('Search latency')).toBeInTheDocument()
    expect(screen.getByText('Billing recovery complete')).toBeInTheDocument()
  })

  it('filters cards by search text', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Payments API outage')

    await user.type(
      screen.getByPlaceholderText('Search by title, service, or owner...'),
      'payments',
    )

    await waitFor(() => expect(document.querySelectorAll('.incident-card')).toHaveLength(1))
    expect(screen.getByText('Payments API outage')).toBeInTheDocument()
    expect(screen.queryByText('Search latency')).not.toBeInTheDocument()
  })

  it('filters cards by selected status', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Payments API outage')

    await user.selectOptions(screen.getAllByRole('combobox')[0], 'Resolved')

    await waitFor(() => expect(document.querySelectorAll('.incident-card')).toHaveLength(1))
    expect(screen.getByText('Billing recovery complete')).toBeInTheDocument()
    expect(screen.queryByText('Payments API outage')).not.toBeInTheDocument()
  })

  it('filters cards by selected severity', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Payments API outage')

    await user.selectOptions(screen.getAllByRole('combobox')[1], 'P1')

    await waitFor(() => expect(document.querySelectorAll('.incident-card')).toHaveLength(1))
    expect(screen.getByText('Payments API outage')).toBeInTheDocument()
    expect(screen.queryByText('Search latency')).not.toBeInTheDocument()
  })
})
