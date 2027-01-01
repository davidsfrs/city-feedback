import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import { useAuth } from '../../../src/shared/auth/useAuth'

const loginResponse = {
    token: 'jwt-test-token',
    tokenType: 'Bearer',
    userId: 'citizen-123',
    email: 'anna.weber@example.de',
    role: 'CITIZEN',
}

function AuthStateProbe() {
    const { token, user, login, logout } = useAuth()

    return (
        <>
            <button type="button" onClick={() => login(loginResponse)}>
                Apply login
            </button>
            <button type="button" onClick={logout}>
                Logout
            </button>
            <p>Token: {token ?? 'none'}</p>
            <p>Email: {user?.email ?? 'none'}</p>
        </>
    )
}

beforeEach(() => {
    sessionStorage.clear()
})

describe('AuthContext', () => {
    it('makes the token and user available after login', () => {
        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        fireEvent.click(screen.getByRole('button', { name: 'Apply login' }))

        expect(screen.getByText('Token: jwt-test-token')).toBeInTheDocument()
        expect(screen.getByText('Email: anna.weber@example.de')).toBeInTheDocument()
    })

    it('starts without an authenticated user', () => {
        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        expect(screen.getByText('Token: none')).toBeInTheDocument()
        expect(screen.getByText('Email: none')).toBeInTheDocument()
    })

    it('clears the token and user after logout', () => {
        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        fireEvent.click(screen.getByRole('button', { name: 'Apply login' }))

        expect(screen.getByText('Token: jwt-test-token')).toBeInTheDocument()
        expect(screen.getByText('Email: anna.weber@example.de')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

        expect(screen.getByText('Token: none')).toBeInTheDocument()
        expect(screen.getByText('Email: none')).toBeInTheDocument()
        expect(sessionStorage.getItem('cityfeedback.auth')).toBeNull()
    })

    it('clears the authentication state even if session storage removal fails', () => {
        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        fireEvent.click(screen.getByRole('button', { name: 'Apply login' }))

        const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
            throw new Error('Storage unavailable')
        })

        try {
            fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

            expect(screen.getByText('Token: none')).toBeInTheDocument()
            expect(screen.getByText('Email: none')).toBeInTheDocument()
        } finally {
            removeItemSpy.mockRestore()
            sessionStorage.clear()
        }
    })

    it('persists the session after login', () => {
        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        fireEvent.click(screen.getByRole('button', { name: 'Apply login' }))

        expect(sessionStorage.getItem('cityfeedback.auth')).toBe(JSON.stringify(loginResponse))
    })

    it('restores an existing session when the provider is initialized', () => {
        sessionStorage.setItem('cityfeedback.auth', JSON.stringify(loginResponse))

        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        expect(screen.getByText('Token: jwt-test-token')).toBeInTheDocument()
        expect(screen.getByText('Email: anna.weber@example.de')).toBeInTheDocument()
    })

    it('removes a corrupted stored session', () => {
        sessionStorage.setItem('cityfeedback.auth', '{invalid-json')

        render(
            <AuthProvider>
                <AuthStateProbe />
            </AuthProvider>,
        )

        expect(screen.getByText('Token: none')).toBeInTheDocument()
        expect(screen.getByText('Email: none')).toBeInTheDocument()

        expect(sessionStorage.getItem('cityfeedback.auth')).toBeNull()
    })
})
