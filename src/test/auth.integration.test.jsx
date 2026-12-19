import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp, signedInAs } from './renderApp'
import { testUser } from './server'

describe('authentication (integration: real routes, store and Axios, mocked network)', () => {
  it('redirects to login, shows a server error, then returns to the page the user wanted', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/customers?q=jo')

    expect(await screen.findByRole('heading', { name: 'Sign in to NEXORA' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Username'), 'emilys')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), 'emilyspass')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('heading', { name: 'Customers', level: 1 })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/customers')
    expect(router.state.location.search).toBe('?q=jo') // the original query string survived
  })

  it('shows validation errors before calling the server', async () => {
    const user = userEvent.setup()
    renderApp('/login')
    await user.click(await screen.findByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Username is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('shows the 403 page when a User opens the admin-only Users page', async () => {
    renderApp('/users', { preloadedState: signedInAs({ ...testUser, role: 'user' }) })
    expect(
      await screen.findByRole('heading', { name: /you don.t have access/i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument() // hidden in the sidebar too
  })
})
