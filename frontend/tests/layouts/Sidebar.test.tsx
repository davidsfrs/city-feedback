import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import Sidebar from '../../src/layouts/Sidebar'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'

type TestRole = 'CITIZEN' | 'STAFF' | 'ADMIN'

function renderSidebar(
    initialEntry = '/citizen',
    onNavigate: () => void = () => undefined,
    role: TestRole = 'CITIZEN',
) {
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
        vi.restoreAllMocks()
    })

    it('displays the citizen navigation', () => {
        renderSidebar()

        expect(screen.getByRole('link', { name: 'Übersicht' })).toHaveAttribute(
            'href',
            '/citizen',
        )
        expect(screen.getByRole('link', { name: 'Anliegen melden' })).toHaveAttribute(
            'href',
            '/citizen/feedback/new',
        )
        expect(screen.getByRole('link', { name: 'Meine Anliegen' })).toHaveAttribute(
            'href',
            '/citizen/feedback',
        )
    })

    it('highlights Meine Anliegen when its page is active', () => {
        renderSidebar('/citizen/feedback')

        expect(screen.getByRole('link', { name: 'Meine Anliegen' })).toHaveClass(
            'bg-white',
        )
    })

    it('displays the administration navigation without a profile entry', () => {
        renderSidebar('/admin', undefined, 'ADMIN')

        expect(screen.getByRole('link', { name: 'Übersicht' })).toHaveAttribute(
            'href',
            '/admin',
        )
        expect(screen.getByRole('link', { name: 'Nutzerverwaltung' })).toHaveAttribute(
            'href',
            '/admin/users',
        )
        expect(screen.getByRole('link', { name: 'Kategorien' })).toHaveAttribute(
            'href',
            '/admin/categories',
        )
        expect(screen.queryByRole('link', { name: 'Profil' })).not.toBeInTheDocument()
    })

    it('highlights Nutzerverwaltung on the user management page', () => {
        renderSidebar('/admin/users', undefined, 'ADMIN')

        expect(screen.getByRole('link', { name: 'Nutzerverwaltung' })).toHaveClass(
            'bg-white',
        )
        expect(screen.getByRole('link', { name: 'Übersicht' })).not.toHaveClass(
            'bg-white',
        )
    })

    it('highlights Kategorien on the category management page', () => {
        renderSidebar('/admin/categories', undefined, 'ADMIN')

        expect(screen.getByRole('link', { name: 'Kategorien' })).toHaveClass(
            'bg-white',
        )
        expect(screen.getByRole('link', { name: 'Übersicht' })).not.toHaveClass(
            'bg-white',
        )
    })

    it('calls onNavigate when a navigation item is clicked', () => {
        const onNavigate = vi.fn()

        renderSidebar('/citizen', onNavigate)

        fireEvent.click(screen.getByRole('link', { name: 'Anliegen melden' }))

        expect(onNavigate).toHaveBeenCalledOnce()
    })
})
