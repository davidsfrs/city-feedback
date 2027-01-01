import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RegisterPage from '../../src/features/usermanagement/pages/RegisterPage.tsx'
import { apiClient } from '../../src/shared/api/apiClient.ts'
import { ApiError } from '../../src/shared/api/apiError.ts'
import { AuthProvider } from '../../src/shared/auth/AuthProvider.tsx'
import { useAuth } from '../../src/shared/auth/useAuth.ts'
import { MemoryRouter, useLocation } from 'react-router'
import type { PropsWithChildren } from 'react'

function TestProviders({ children }: PropsWithChildren) {
    return (
        <MemoryRouter>
            <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
    )
}

function AuthStateProbe() {
    const { user } = useAuth()

    return <p>{user?.email ?? 'Not authenticated'}</p>
}

function LocationProbe() {
    const { pathname } = useLocation()

    return <p data-testid="current-path">{pathname}</p>
}

describe('RegisterPage', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders first name and last name fields', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('Vorname')).toHaveAttribute('type', 'text')
        expect(screen.getByLabelText('Nachname')).toHaveAttribute('type', 'text')
    })

    it('limits first and last names to 100 characters', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('Vorname')).toHaveAttribute('maxlength', '100')
        expect(screen.getByLabelText('Nachname')).toHaveAttribute('maxlength', '100')
    })

    it('renders email and password fields', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('E-Mail-Adresse')).toHaveAttribute('type', 'email')
        expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'password')
    })

    it('requires all registration fields', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('Vorname')).toBeRequired()
        expect(screen.getByLabelText('Nachname')).toBeRequired()
        expect(screen.getByLabelText('E-Mail-Adresse')).toBeRequired()
        expect(screen.getByLabelText('Passwort')).toBeRequired()
    })

    it('requires a password with at least eight characters', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByLabelText('Passwort')).toHaveAttribute('minlength', '8')
    })

    it('renders a registration submit button', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.getByRole('button', { name: 'Jetzt registrieren' })).toHaveAttribute(
            'type',
            'submit',
        )
    })

    it('does not allow users to select a role during registration', () => {
        render(<RegisterPage />, { wrapper: TestProviders })

        expect(screen.queryByLabelText(/rolle/i)).not.toBeInTheDocument()
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
        expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    })

    it('submits registration data without a user role', async () => {
        const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue(null)

        render(<RegisterPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('Vorname'), {
            target: { value: 'Anna' },
        })
        fireEvent.change(screen.getByLabelText('Nachname'), {
            target: { value: 'Weber' },
        })
        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.change(screen.getByLabelText('Passwort bestätigen'), {
            target: { value: 'secure-password' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Jetzt registrieren' }))

        await waitFor(() => {
            expect(postSpy).toHaveBeenCalledWith('/api/auth/register', {
                firstName: 'Anna',
                lastName: 'Weber',
                email: 'anna.weber@example.de',
                password: 'secure-password',
            })
        })
        expect(await screen.findByRole('alert')).toHaveTextContent('Registrierung fehlgeschlagen')
    })

    it('shows an error when the email is already registered', async () => {
        vi.spyOn(apiClient, 'post').mockRejectedValue(new ApiError('Email already registered', 409))

        render(<RegisterPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('Vorname'), {
            target: { value: 'Anna' },
        })
        fireEvent.change(screen.getByLabelText('Nachname'), {
            target: { value: 'Weber' },
        })
        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.change(screen.getByLabelText('Passwort bestätigen'), {
            target: { value: 'secure-password' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Jetzt registrieren' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Diese E-Mail-Adresse ist bereits registriert',
        )
    })

    it('shows a generic error when registration fails', async () => {
        vi.spyOn(apiClient, 'post').mockRejectedValue(new ApiError('Network request failed'))

        render(<RegisterPage />, { wrapper: TestProviders })

        fireEvent.change(screen.getByLabelText('Vorname'), {
            target: { value: 'Anna' },
        })
        fireEvent.change(screen.getByLabelText('Nachname'), {
            target: { value: 'Weber' },
        })
        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.change(screen.getByLabelText('Passwort bestätigen'), {
            target: { value: 'secure-password' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Jetzt registrieren' }))

        expect(await screen.findByRole('alert')).toHaveTextContent('Registrierung fehlgeschlagen')
    })

    it('updates the authentication context after successful registration', async () => {
        vi.spyOn(apiClient, 'post').mockResolvedValue({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId: 'citizen-123',
            email: 'anna.weber@example.de',
            role: 'CITIZEN',
        })

        render(
            <>
                <RegisterPage />
                <AuthStateProbe />
                <LocationProbe />
            </>,
            { wrapper: TestProviders },
        )

        fireEvent.change(screen.getByLabelText('Vorname'), {
            target: { value: 'Anna' },
        })
        fireEvent.change(screen.getByLabelText('Nachname'), {
            target: { value: 'Weber' },
        })
        fireEvent.change(screen.getByLabelText('E-Mail-Adresse'), {
            target: { value: 'anna.weber@example.de' },
        })
        fireEvent.change(screen.getByLabelText('Passwort'), {
            target: { value: 'secure-password' },
        })
        fireEvent.change(screen.getByLabelText('Passwort bestätigen'), {
            target: { value: 'secure-password' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Jetzt registrieren' }))

        expect(await screen.findByText('anna.weber@example.de')).toBeInTheDocument()
        await waitFor(() => {
            expect(screen.getByTestId('current-path')).toHaveTextContent('/citizen')
        })
    })
})
