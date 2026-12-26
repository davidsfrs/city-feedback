import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminDashboard from '../../../src/features/usermanagement/pages/AdminDashboard'
import { apiClient } from '../../../src/shared/api/apiClient'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import type { UserProfile } from '../../../src/features/usermanagement/types/profileTypes'

const mockUsers: UserProfile[] = [
    {
        id: 'user-1',
        firstName: 'Anna',
        lastName: 'Schmidt',
        email: 'anna@example.com',
        role: 'CITIZEN',
        accountStatus: 'ACTIVE',
    },
    {
        id: 'user-2',
        firstName: 'Thomas',
        lastName: 'Müller',
        email: 'thomas@example.com',
        role: 'STAFF',
        accountStatus: 'INACTIVE',
    },
    {
        id: 'user-3',
        firstName: 'Maria',
        lastName: 'Schneider',
        email: 'maria@example.com',
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
    },
]

describe('AdminDashboard', () => {
    beforeEach(() => {
        sessionStorage.setItem('cityfeedback.auth', JSON.stringify({
            token: 'test-token',
            tokenType: 'Bearer',
            userId: 'user-3',
            email: 'maria@example.com',
            role: 'ADMIN',
        }))

        vi.spyOn(apiClient, 'get').mockResolvedValue(mockUsers)
    })

    afterEach(() => {
        vi.restoreAllMocks()
        sessionStorage.removeItem('cityfeedback.auth')
    })

    function renderAdminUsersPage() {
        return render(
            <AuthProvider>
                <AdminDashboard />
            </AuthProvider>,
        )
    }

    it('displays the user management heading', async () => {
        renderAdminUsersPage()

        await screen.findByRole('table')

        expect(
            screen.getByRole('heading', { name: 'Nutzerverwaltung' }),
        ).toBeInTheDocument()
    })

    it('requests all registered users with the authentication token', async () => {
        renderAdminUsersPage()

        await screen.findByRole('table')

        expect(apiClient.get).toHaveBeenCalledWith(
            '/api/admin/users',
            'test-token',
        )
    })

    it('displays a loading message while fetching users', () => {
        vi.mocked(apiClient.get).mockReturnValueOnce(
            new Promise(() => {}),
        )

        renderAdminUsersPage()

        expect(screen.getByRole('status')).toHaveTextContent(
            'Benutzer werden geladen.',
        )
    })

    it('displays the user table with the required columns', async () => {
        renderAdminUsersPage()

        const table = await screen.findByRole('table')

        expect(
            within(table).getByRole('columnheader', { name: 'Name' }),
        ).toBeInTheDocument()

        expect(
            within(table).getByRole('columnheader', { name: 'E-Mail-Adresse' }),
        ).toBeInTheDocument()

        expect(
            within(table).getByRole('columnheader', { name: 'Benutzerrolle' }),
        ).toBeInTheDocument()

        expect(
            within(table).getByRole('columnheader', { name: 'Kontostatus' }),
        ).toBeInTheDocument()
    })

    it('displays all registered users', async () => {
        renderAdminUsersPage()

        const table = await screen.findByRole('table')

        expect(within(table).getAllByRole('row')).toHaveLength(4)

        expect(within(table).getByText('Anna Schmidt')).toBeInTheDocument()
        expect(within(table).getByText('Thomas Müller')).toBeInTheDocument()
        expect(within(table).getByText('Maria Schneider')).toBeInTheDocument()
    })

    it('displays the email address of each user', async () => {
        renderAdminUsersPage()

        const table = await screen.findByRole('table')

        expect(within(table).getByText('anna@example.com')).toBeInTheDocument()
        expect(within(table).getByText('thomas@example.com')).toBeInTheDocument()
        expect(within(table).getByText('maria@example.com')).toBeInTheDocument()
    })

    it.each([
        ['Anna Schmidt', 'Bürger'],
        ['Thomas Müller', 'Mitarbeiter'],
        ['Maria Schneider', 'Administrator'],
    ])('displays the correct role for %s', async (name, role) => {
        renderAdminUsersPage()

        const row = await screen.findByRole('row', {
            name: new RegExp(name),
        })

        expect(within(row).getByText(role)).toBeInTheDocument()
    })

    it.each([
        ['Anna Schmidt', 'Aktiv'],
        ['Thomas Müller', 'Inaktiv'],
    ])('displays the correct account status for %s', async (name, status) => {
        renderAdminUsersPage()

        const row = await screen.findByRole('row', {
            name: new RegExp(name),
        })

        expect(within(row).getByText(status)).toBeInTheDocument()
    })

    it('displays a message when no users are registered', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce([])

        renderAdminUsersPage()

        expect(
            await screen.findByText('Keine Benutzer vorhanden.'),
        ).toBeInTheDocument()
    })

    it('displays an error message when loading users fails', async () => {
        vi.mocked(apiClient.get).mockRejectedValueOnce(
            new Error('Network request failed'),
        )

        renderAdminUsersPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzer konnten nicht geladen werden.',
        )
    })

    it('displays an error message when the response is empty', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(null)

        renderAdminUsersPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzer konnten nicht geladen werden.',
        )
    })
})