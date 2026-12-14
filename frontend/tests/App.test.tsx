import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../src/App'

describe('App', () => {
    it('renders the home page by default', () => {
        render(
            <MemoryRouter>
                <App />
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('heading', {
                name: 'Welcome to CityFeedback',
            }),
        ).toBeInTheDocument()
    })

    it('navigates to the login page when clicking the login link', async () => {
        const user = userEvent.setup()

        render(
            <MemoryRouter>
                <App />
            </MemoryRouter>,
        )

        await user.click(
            screen.getByRole('link', { name: 'Login' }),
        )

        expect(
            screen.getByRole('heading', { name: 'Willkommen zurück' }),
        ).toBeInTheDocument()
    })

    it('renders the not found page for unknown routes', () => {
        render(
            <MemoryRouter initialEntries={['/unknown']}>
                <App />
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('heading', {
                name: '404 - Page not found',
            }),
        ).toBeInTheDocument()
    })
})