import { beforeEach, describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'

import App from '../src/App'
import { apiClient } from '../src/shared/api/apiClient'

function CurrentPath() {
    const { pathname } = useLocation()
    return <p data-testid="current-path">{pathname}</p>
}

function renderAppAsRole(path: string, role: string) {
    sessionStorage.setItem(
        'cityfeedback.auth',
        JSON.stringify({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId: 'test-user',
            email: 'test@example.de',
            role,
        }),
    )

    return render(
        <MemoryRouter initialEntries={[path]}>
            <App />
            <CurrentPath />
        </MemoryRouter>,
    )
}

describe('App', () => {
    beforeEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)
    })

    it('redirects unauthenticated users from root to login', () => {
        render(
            <MemoryRouter initialEntries={['/']}>
                <App />
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('heading', { name: 'Willkommen zurück' }),
        ).toBeInTheDocument()
    })

    it('renders the login page at /login', () => {
        render(
            <MemoryRouter initialEntries={['/login']}>
                <App />
            </MemoryRouter>,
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
            screen.getByRole('heading', { name: '404 - Page not found' }),
        ).toBeInTheDocument()
    })

    it.each([
        '/citizen',
        '/staff',
        '/admin',
        '/admin/users',
        '/admin/categories',
        '/profile',
    ])('redirects unauthenticated users from %s to login', (path) => {
        render(
            <MemoryRouter initialEntries={[path]}>
                <App />
            </MemoryRouter>,
        )

        expect(
            screen.getByRole('heading', { name: 'Willkommen zurück' }),
        ).toBeInTheDocument()
    })

    it.each([
        ['/citizen', 'CITIZEN'],
        ['/staff', 'STAFF'],
        ['/admin', 'ADMIN'],
        ['/admin/users', 'ADMIN'],
        ['/admin/categories', 'ADMIN'],
        ['/profile', 'CITIZEN'],
    ])('allows role %s to access the corresponding route', (path, role) => {
        renderAppAsRole(path, role)
        expect(screen.getByTestId('current-path')).toHaveTextContent(path)
    })

    it.each([
        ['/admin', 'CITIZEN', '/citizen'],
        ['/admin/users', 'CITIZEN', '/citizen'],
        ['/admin/categories', 'CITIZEN', '/citizen'],
        ['/staff', 'CITIZEN', '/citizen'],
        ['/admin', 'STAFF', '/staff'],
        ['/admin/users', 'STAFF', '/staff'],
        ['/admin/categories', 'STAFF', '/staff'],
        ['/citizen', 'STAFF', '/staff'],
        ['/citizen', 'ADMIN', '/admin'],
        ['/staff', 'ADMIN', '/admin'],
    ])(
        'redirects role %s from an unauthorized route to its dashboard',
        (requestedPath, role, expectedPath) => {
            renderAppAsRole(requestedPath, role)
            expect(screen.getByTestId('current-path')).toHaveTextContent(expectedPath)
        },
    )

    it('redirects to login after logout', async () => {
        renderAppAsRole('/citizen', 'CITIZEN')

        fireEvent.click(screen.getByRole('button', { name: 'Abmelden' }))

        expect(
            await screen.findByRole('heading', { name: 'Willkommen zurück' }),
        ).toBeInTheDocument()
    })

    it.each([
        ['CITIZEN', '/citizen'],
        ['STAFF', '/staff'],
        ['ADMIN', '/admin'],
    ] as const)(
        'redirects %s from root to its dashboard',
        async (role, expectedPath) => {
            renderAppAsRole('/', role)

            await waitFor(() => {
                expect(screen.getByTestId('current-path')).toHaveTextContent(
                    expectedPath,
                )
            })
        },
    )

    it('allows citizens to access the create feedback page', async () => {
        renderAppAsRole('/citizen/feedback/new', 'CITIZEN')

        expect(
            await screen.findByRole('heading', {
                name: 'Neues Anliegen melden',
            }),
        ).toBeInTheDocument()
    })

    it.each([
        ['STAFF', '/staff'],
        ['ADMIN', '/admin'],
    ] as const)(
        'redirects %s away from the citizen create feedback page',
        async (role, expectedPath) => {
            renderAppAsRole('/citizen/feedback/new', role)

            await waitFor(() => {
                expect(screen.getByTestId('current-path')).toHaveTextContent(
                    expectedPath,
                )
            })
        },
    )
})
