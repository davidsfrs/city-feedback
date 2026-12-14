import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginPage from '../../../src/features/usermanagement/pages/LoginPage'
import {apiClient} from "../../../src/shared/api/apiClient.ts";
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import { useAuth } from '../../../src/shared/auth/useAuth'
import { MemoryRouter, useLocation } from 'react-router'
import type { PropsWithChildren } from 'react'

function TestProviders({ children }: PropsWithChildren) {
    return (
        <MemoryRouter>
            <AuthProvider>
                {children}
            </AuthProvider>
        </MemoryRouter>
    )
}

function LocationProbe() {
    const { pathname } = useLocation()

    return <p data-testid="current-path">{pathname}</p>
}

function AuthStateProbe() {
    const { user } = useAuth()

    return <p>{user?.email ?? 'Not authenticated'}</p>
}

describe('LoginPage', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders email and password fields', () => {
        render(<LoginPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('E-Mail-Adresse')).toHaveAttribute('type', 'email')
        expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'password')
    })

    it('\'renders email and password fields', () => {
        render(<LoginPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('E-Mail-Adresse')).toHaveAttribute('required')
        expect(screen.getByLabelText('Passwort')).toHaveAttribute('required')
    })

    it('requires a password with at least eight characters', () => {
        render(<LoginPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('Passwort')).toHaveAttribute('minlength', '8')
    })

    it('renders a login submit button', () => {
        render(<LoginPage />, { wrapper: TestProviders })

        expect(
            screen.getByRole('button', { name: 'Sicher anmelden' }),
        ).toHaveAttribute('type', 'submit')
    })

    it('submits the credentials to the login endpoint', async () => {
        const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue(null)

        render(<LoginPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.submit(
            screen.getByRole('button', { name: 'Sicher anmelden' }).closest('form')!,
        )

        await waitFor(() => {
            expect(postSpy).toHaveBeenCalledWith('/api/auth/login', {
                email: 'anna.weber@example.de',
                password: 'secure-password',
            })
        })
    })

    it('shows an error when login fails', async () => {
        vi.spyOn(apiClient, 'post').mockRejectedValue(new Error('Unauthorized'))

        render(<LoginPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.submit(
            screen.getByRole('button', { name: 'Sicher anmelden' }).closest('form')!,
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Anmeldung fehlgeschlagen',
        )
    })

    it('updates the authentication context after successful login', async () => {
        vi.spyOn(apiClient, 'post').mockResolvedValue({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId: 'citizen-123',
            email: 'anna.weber@example.de',
            role: 'CITIZEN',
        })

        render(
            <>
                <LoginPage />
                <AuthStateProbe />
            </>,
            { wrapper: TestProviders },
        )

        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Sicher anmelden' }))

        expect(await screen.findByText('anna.weber@example.de')).toBeInTheDocument()
    })

    it('submits the credentials to the login endpoint', async () => {
        const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue(null)

        render(<LoginPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })

        fireEvent.submit(
            screen.getByRole('button', { name: 'Sicher anmelden' }).closest('form')!,
        )

        await waitFor(() => {
            expect(postSpy).toHaveBeenCalledWith('/api/auth/login', {
                email: 'anna.weber@example.de',
                password: 'secure-password',
            })
        })
    })

    it.each([
        ['CITIZEN', '/citizen'],
        ['STAFF', '/staff'],
        ['ADMIN', '/admin'],
    ] as const)(
        'redirects %s to its dashboard after successful login',
        async (role, expectedPath) => {
            vi.spyOn(apiClient, 'post').mockResolvedValue({
                token: 'jwt-test-token',
                tokenType: 'Bearer',
                userId: 'test-user',
                email: 'test@example.de',
                role,
            })

            render(
                <>
                    <LoginPage />
                    <LocationProbe />
                </>,
                { wrapper: TestProviders },
            )

            fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
                target: { value: 'test@example.de' },
            })

            fireEvent.change(screen.getByLabelText('Passwort'), {
                target: { value: 'secure-password' },
            })

            fireEvent.click(
                screen.getByRole('button', { name: 'Sicher anmelden' }),
            )

            await waitFor(() => {
                expect(screen.getByTestId('current-path'))
                    .toHaveTextContent(expectedPath)
            })
        },
    )
})