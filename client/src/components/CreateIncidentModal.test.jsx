import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CreateIncidentModal from './CreateIncidentModal'

describe('CreateIncidentModal', () => {
  it('enforces required fields and minimum text lengths before submission', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn()
    render(<CreateIncidentModal onCreate={onCreate} onClose={vi.fn()} />)

    const title = screen.getByLabelText('Title')
    const description = screen.getByLabelText('Description')
    expect(title).toBeRequired()
    expect(title).toHaveAttribute('minLength', '5')
    expect(description).toBeRequired()
    expect(description).toHaveAttribute('minLength', '10')

    await user.click(screen.getByRole('button', { name: 'Create Incident' }))
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('shows a submitting state and closes after successful creation', async () => {
    const user = userEvent.setup()
    let finishCreate
    const onCreate = vi.fn(() => new Promise((resolve) => {
      finishCreate = resolve
    }))
    const onClose = vi.fn()
    render(<CreateIncidentModal onCreate={onCreate} onClose={onClose} />)

    await user.type(screen.getByLabelText('Title'), 'Database connection outage')
    await user.type(screen.getByLabelText('Service'), 'database')
    await user.type(screen.getByLabelText('Owner'), 'Alex')
    await user.type(screen.getByLabelText('Description'), 'Connections are failing for database clients.')
    await user.click(screen.getByRole('button', { name: 'Create Incident' }))

    expect(onCreate).toHaveBeenCalledWith({
      title: 'Database connection outage',
      service: 'database',
      severity: 'P2',
      owner: 'Alex',
      description: 'Connections are failing for database clients.',
    })
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled()

    finishCreate()
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
  })

  it('shows submission errors and re-enables the form', async () => {
    const user = userEvent.setup()
    const onCreate = vi.fn().mockRejectedValue(new Error('API unavailable'))
    render(<CreateIncidentModal onCreate={onCreate} onClose={vi.fn()} />)

    await user.type(screen.getByLabelText('Title'), 'Database connection outage')
    await user.type(screen.getByLabelText('Service'), 'database')
    await user.type(screen.getByLabelText('Owner'), 'Alex')
    await user.type(screen.getByLabelText('Description'), 'Connections are failing for database clients.')
    await user.click(screen.getByRole('button', { name: 'Create Incident' }))

    expect(await screen.findByText('API unavailable')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create Incident' })).toBeEnabled()
  })
})
