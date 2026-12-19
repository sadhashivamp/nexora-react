import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp, signedInAs } from './renderApp'
import { API, server, testUser } from './server'

const asAdmin = { preloadedState: signedInAs(testUser) }

describe('customers page (integration)', () => {
  it('lists customers with pagination', async () => {
    renderApp('/customers', asAdmin)
    expect(await screen.findByText('Emily Tester1')).toBeInTheDocument()
    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing 1–10 of 25')

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(await screen.findByText('Emily Tester21')).toBeInTheDocument()
  })

  it('searches after typing stops and keeps the search in the URL', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/customers', asAdmin)
    await screen.findByText('Emily Tester1')

    await user.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'sophia')

    // Wait for the OLD rows to go away: "Sophia Tester3" is already on page 1 before searching,
    // so finding her alone would pass before the search even ran.
    const table = screen.getByRole('table')
    await waitFor(() => expect(within(table).queryByText('Emily Tester1')).not.toBeInTheDocument())
    expect(within(table).getByText('Sophia Tester3')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=sophia')
  })

  it('shows an error with a working Retry button', async () => {
    let fail = true
    server.use(
      http.get(`${API}/users`, () =>
        fail
          ? HttpResponse.json({ message: 'down' }, { status: 500 })
          : HttpResponse.json({ users: [], total: 0 }),
      ),
    )
    renderApp('/customers', asAdmin)
    expect(await screen.findByText("Couldn't load customers")).toBeInTheDocument()

    fail = false
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByText('No customers yet')).toBeInTheDocument()
  })
})
