import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import IncidentDetail from './IncidentDetail'
import { addTimelineUpdate } from '../api/incidents'

vi.mock('../api/incidents', () => ({
  addTimelineUpdate: vi.fn(),
  updateIncident: vi.fn(),
  deleteIncident: vi.fn(),
}))

describe('IncidentDetail', () => {
  it('renders timeline entries and submits status updates', async () => {
    const user = userEvent.setup()
    const incident = {
      _id: 'incident-1',
      title: 'Payments API outage',
      service: 'payments',
      severity: 'P1',
      status: 'Investigating',
      description: 'Elevated payment failures.',
      owner: 'Alex',
      createdAt: '2026-01-01T00:00:00.000Z',
      timeline: [{
        _id: 'timeline-1',
        message: 'Investigation started.',
        status: 'Investigating',
        author: 'Alex',
        createdAt: '2026-01-01T00:01:00.000Z',
      }],
      postmortem: { rootCause: '', actionItems: [] },
    }
    const updated = {
      ...incident,
      status: 'Resolved',
      timeline: [
        ...incident.timeline,
        {
          message: 'Mitigation is complete.',
          status: 'Resolved',
          author: 'Alex',
          createdAt: '2026-01-01T00:02:00.000Z',
        },
      ],
    }
    addTimelineUpdate.mockResolvedValue(updated)
    const onUpdated = vi.fn()

    render(
      <IncidentDetail
        incident={incident}
        onBack={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    )

    expect(screen.getByText('Investigation started.')).toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox'), 'Resolved')
    await user.type(
      screen.getByPlaceholderText('Add status update (e.g., Rolled back ingress config)...'),
      'Mitigation is complete.',
    )
    await user.click(screen.getByRole('button', { name: 'Post Update' }))

    await waitFor(() => expect(addTimelineUpdate).toHaveBeenCalledWith('incident-1', {
      message: 'Mitigation is complete.',
      author: 'Alex',
      status: 'Resolved',
    }))
    expect(onUpdated).toHaveBeenCalledWith(updated)
  })
})
