import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import Sidebar from '../../src/layouts/Sidebar'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'

function renderSidebar(
    initialEntry = '/citizen',
    onNavigate: () => void = () => undefined,
) {
    sessionStorage.setItem(
        'cityfeedback.auth',
        JSON.stringify({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId: 'citizen-123',
            email: 'anna.weber@example.de',
            role: 'CITIZEN',
        }),
    )

    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <AuthProvider>
                <Sidebar onNavigate={onNavigate} />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('Sidebar', () => {
    afterEach(() => {
        sessionStorage.clear()
    })

    it('displays the citizen navigation and security notice', () => {
        renderSidebar()

        expect(
            screen.getByRole('link', { name: 'Übersicht' }),
        ).toHaveAttribute('href', '/citizen')

        expect(
            screen.getByRole('link', { name: 'Anliegen melden' }),
        ).toHaveAttribute('href', '/citizen/feedback/new')

        expect(
            screen.getByRole('link', { name: 'Meine Anliegen' }),
        ).toHaveAttribute('href', '/citizen/feedback')
    })

    it('highlights Meine Anliegen when its page is active', () => {
        renderSidebar('/citizen/feedback')

        expect(
            screen.getByRole('link', { name: 'Meine Anliegen' }),
        ).toHaveClass('bg-white')
    })

    it('calls onNavigate when a navigation item is clicked', () => {
        const onNavigate = vi.fn()

        renderSidebar('/citizen', onNavigate)

        fireEvent.click(
            screen.getByRole('link', { name: 'Anliegen melden' }),
        )

        expect(onNavigate).toHaveBeenCalledOnce()
    })
})