import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import Header from '../../src/layouts/Header'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const profile = {
    id: 'citizen-123',
    firstName: 'Anna',
    lastName: 'Weber',
    email: 'anna.weber@example.de',
    role: 'CITIZEN',
    accountStatus: 'ACTIVE',
}

function renderHeader(
    initialEntry = '/citizen',
    onMenuClick = vi.fn(),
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
                <Header onMenuClick={onMenuClick} />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('Header', () => {
    beforeEach(() => {
        sessionStorage.clear()

        vi.spyOn(apiClient, 'get').mockResolvedValue(profile as never)
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('displays the page title and city administration', async () => {
        renderHeader()

        expect(
            screen.getByRole('heading', { name: 'Übersicht' }),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Stadtverwaltung Neustadt'),
        ).toBeInTheDocument()

        expect(
            await screen.findByText('Anna Weber'),
        ).toBeInTheDocument()

        expect(screen.getByText('Bürgerin')).toBeInTheDocument()
    })

    it('displays Meine Anliegen as the title for the all feedbacks view', () => {
        renderHeader('/citizen?view=all')

        expect(
            screen.getByRole('heading', { name: 'Meine Anliegen' }),
        ).toBeInTheDocument()
    })

    it('displays the correct title for the create feedback page', () => {
        renderHeader('/citizen/feedback/new')

        expect(
            screen.getByRole('heading', { name: 'Anliegen melden' }),
        ).toBeInTheDocument()
    })

    it('opens the mobile navigation when the menu button is clicked', () => {
        const onMenuClick = vi.fn()

        renderHeader('/citizen', onMenuClick)

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Navigation öffnen',
            }),
        )

        expect(onMenuClick).toHaveBeenCalledOnce()
    })

    it('opens the notifications panel', () => {
        renderHeader()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Benachrichtigungen öffnen',
            }),
        )

        expect(
            screen.getByRole('region', {
                name: 'Benachrichtigungen',
            }),
        ).toHaveTextContent(
            'Die Benachrichtigungsfunktion ist derzeit noch nicht verfügbar.',
        )
    })

    it('opens the profile menu and allows logout', async () => {
        renderHeader()

        const profileButton = await screen.findByRole('button', {
            name: 'Profilmenü für Anna Weber öffnen',
        })

        fireEvent.click(profileButton)

        expect(
            screen.getByRole('menuitem', { name: /Mein Profil/ }),
        ).toBeInTheDocument()

        fireEvent.click(
            screen.getByRole('menuitem', { name: /Abmelden/ }),
        )

        expect(
            sessionStorage.getItem('cityfeedback.auth'),
        ).toBeNull()
    })

    it('falls back to the email address when the profile cannot be loaded', async () => {
        vi.mocked(apiClient.get).mockRejectedValueOnce(
            new Error('Network request failed'),
        )

        renderHeader()

        expect(
            await screen.findByRole('button', {
                name: 'Profilmenü für anna.weber@example.de öffnen',
            }),
        ).toBeInTheDocument()
    })

    it('sends an authenticated request to load the user profile', () => {
        renderHeader()

        expect(apiClient.get).toHaveBeenCalledWith(
            '/api/users/me',
            'jwt-test-token',
        )
    })
})
