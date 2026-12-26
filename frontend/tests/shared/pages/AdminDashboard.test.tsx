import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminDashboard from '../../../src/features/usermanagement/pages/AdminDashboard'
import { apiClient } from '../../../src/shared/api/apiClient'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import type { UserProfile } from '../../../src/features/usermanagement/types/profileTypes'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../../../src/shared/api/apiError'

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

    function renderAdminDashboard() {
        return render(
            <AuthProvider>
                <AdminDashboard />
            </AuthProvider>,
        )
    }

    it('displays the user management heading', async () => {
        renderAdminDashboard()

        await screen.findByRole('table')

        expect(
            screen.getByRole('heading', { name: 'Nutzerverwaltung' }),
        ).toBeInTheDocument()
    })

    it('requests all registered users with the authentication token', async () => {
        renderAdminDashboard()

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

        renderAdminDashboard()

        expect(screen.getByRole('status')).toHaveTextContent(
            'Benutzer werden geladen.',
        )
    })

    it('displays the user table with the required columns', async () => {
        renderAdminDashboard()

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

        expect(
            within(table).getByRole('columnheader', { name: 'Aktionen' }),
        ).toBeInTheDocument()
    })

    it('displays all registered users', async () => {
        renderAdminDashboard()

        const table = await screen.findByRole('table')

        expect(within(table).getAllByRole('row')).toHaveLength(4)

        expect(within(table).getByText('Anna Schmidt')).toBeInTheDocument()
        expect(within(table).getByText('Thomas Müller')).toBeInTheDocument()
        expect(within(table).getByText('Maria Schneider')).toBeInTheDocument()
    })

    it('displays the email address of each user', async () => {
        renderAdminDashboard()

        const table = await screen.findByRole('table')

        expect(within(table).getByText('anna@example.com')).toBeInTheDocument()
        expect(within(table).getByText('thomas@example.com')).toBeInTheDocument()
        expect(within(table).getByText('maria@example.com')).toBeInTheDocument()
    })

    it.each([
        ['Anna Schmidt', 'CITIZEN'],
        ['Thomas Müller', 'STAFF'],
        ['Maria Schneider', 'ADMIN'],
    ])('displays the current role for %s', async (name, role) => {
        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: `Benutzerrolle von ${name}`,
        })

        expect(roleSelect).toHaveValue(role)
    })

    it.each([
        ['Anna Schmidt', 'Aktiv'],
        ['Thomas Müller', 'Inaktiv'],
    ])('displays the correct account status for %s', async (name, status) => {
        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: new RegExp(name),
        })

        expect(within(row).getByText(status)).toBeInTheDocument()
    })

    it('displays a message when no users are registered', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce([])

        renderAdminDashboard()

        expect(
            await screen.findByText('Keine Benutzer vorhanden.'),
        ).toBeInTheDocument()
    })

    it('displays an error message when loading users fails', async () => {
        vi.mocked(apiClient.get).mockRejectedValueOnce(
            new Error('Network request failed'),
        )

        renderAdminDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzer konnten nicht geladen werden.',
        )
    })

    it('displays an error message when the response is empty', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(null)

        renderAdminDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzer konnten nicht geladen werden.',
        )
    })

    it('provides all available user roles', async () => {
        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        expect(
            within(roleSelect).getByRole('option', { name: 'Bürger' }),
        ).toHaveValue('CITIZEN')

        expect(
            within(roleSelect).getByRole('option', { name: 'Mitarbeiter' }),
        ).toHaveValue('STAFF')

        expect(
            within(roleSelect).getByRole('option', { name: 'Administrator' }),
        ).toHaveValue('ADMIN')
    })

    it('submits the selected role for the correct user', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        expect(patchSpy).toHaveBeenCalledTimes(1)

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/users/user-1/role',
            { role: 'STAFF' },
            'test-token',
        )
    })

    it('reloads the user list after a successful role change', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockResolvedValueOnce(
                mockUsers.map((currentUser) =>
                    currentUser.id === 'user-1'
                        ? { ...currentUser, role: 'STAFF' }
                        : currentUser,
                ),
            )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Die Benutzerrolle wurde erfolgreich geändert.',
        )

        expect(apiClient.get).toHaveBeenCalledTimes(2)
        expect(apiClient.get).toHaveBeenLastCalledWith(
            '/api/admin/users',
            'test-token',
        )

        expect(
            screen.getByRole('combobox', {
                name: 'Benutzerrolle von Anna Schmidt',
            }),
        ).toHaveValue('STAFF')
    })

    it('displays an error message when a role change fails', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockRejectedValueOnce(
            new Error('Role change rejected'),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzerrolle konnte nicht geändert werden.',
        )

        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('preserves the original role when a role change fails', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockRejectedValueOnce(
            new Error('Role change rejected'),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'ADMIN')

        await screen.findByRole('alert')

        expect(roleSelect).toHaveValue('CITIZEN')
        expect(apiClient.get).toHaveBeenCalledTimes(1)
    })

    it('disables role selection while a role change is pending', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockReturnValueOnce(
            new Promise(() => {}),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        for (const select of screen.getAllByRole('combobox')) {
            expect(select).toBeDisabled()
        }
    })

    it('displays an error when refreshing users after a role change fails', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockRejectedValueOnce(new Error('Network request failed'))

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Benutzerrolle wurde geändert, aber die Benutzerliste konnte nicht aktualisiert werden.',
        )
    })

    it('displays a deactivate button for active users', async () => {
        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        expect(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        ).toBeInTheDocument()

        expect(
            within(row).queryByRole('button', { name: 'Aktivieren' }),
        ).not.toBeInTheDocument()
    })

    it('displays an activate button for inactive users', async () => {
        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Thomas Müller/,
        })

        expect(
            within(row).getByRole('button', { name: 'Aktivieren' }),
        ).toBeInTheDocument()

        expect(
            within(row).queryByRole('button', { name: 'Deaktivieren' }),
        ).not.toBeInTheDocument()
    })

    it('submits a deactivation request for the correct user', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        )

        expect(patchSpy).toHaveBeenCalledTimes(1)

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/users/user-1/deactivate',
            undefined,
            'test-token',
        )
    })

    it('submits an activation request for the correct user', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Thomas Müller/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Aktivieren' }),
        )

        expect(patchSpy).toHaveBeenCalledTimes(1)

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/users/user-2/activate',
            undefined,
            'test-token',
        )
    })

    it('updates the account status after successful deactivation', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockResolvedValueOnce(
                mockUsers.map((currentUser) =>
                    currentUser.id === 'user-1'
                        ? { ...currentUser, accountStatus: 'INACTIVE' }
                        : currentUser,
                ),
            )

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        )

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Das Benutzerkonto wurde erfolgreich deaktiviert.',
        )

        expect(apiClient.get).toHaveBeenCalledTimes(2)
        expect(within(row).getByText('Inaktiv')).toBeInTheDocument()

        expect(
            within(row).getByRole('button', { name: 'Aktivieren' }),
        ).toBeInTheDocument()
    })

    it('updates the account status after successful activation', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockResolvedValueOnce(
                mockUsers.map((currentUser) =>
                    currentUser.id === 'user-2'
                        ? { ...currentUser, accountStatus: 'ACTIVE' }
                        : currentUser,
                ),
            )

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Thomas Müller/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Aktivieren' }),
        )

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Das Benutzerkonto wurde erfolgreich aktiviert.',
        )

        expect(apiClient.get).toHaveBeenCalledTimes(2)
        expect(within(row).getByText('Aktiv')).toBeInTheDocument()

        expect(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        ).toBeInTheDocument()
    })

    it.each([
        [
            'Anna Schmidt',
            'Deaktivieren',
            'Aktiv',
            'Das Benutzerkonto konnte nicht deaktiviert werden.',
        ],
        [
            'Thomas Müller',
            'Aktivieren',
            'Inaktiv',
            'Das Benutzerkonto konnte nicht aktiviert werden.',
        ],
    ])(
        'preserves the account status when the action fails for %s',
        async (name, action, originalStatus, errorMessage) => {
            const user = userEvent.setup()

            vi.spyOn(apiClient, 'patch').mockRejectedValueOnce(
                new Error('Account status change rejected'),
            )

            renderAdminDashboard()

            const row = await screen.findByRole('row', {
                name: new RegExp(name),
            })

            await user.click(
                within(row).getByRole('button', { name: action }),
            )

            expect(await screen.findByRole('alert')).toHaveTextContent(
                errorMessage,
            )

            expect(within(row).getByText(originalStatus)).toBeInTheDocument()
            expect(screen.queryByRole('status')).not.toBeInTheDocument()
            expect(apiClient.get).toHaveBeenCalledTimes(1)
        },
    )

    it('disables administrative actions while an account update is pending', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockReturnValueOnce(
            new Promise(() => {}),
        )

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        )

        for (const button of screen.getAllByRole('button')) {
            expect(button).toBeDisabled()
        }

        for (const select of screen.getAllByRole('combobox')) {
            expect(select).toBeDisabled()
        }
    })

    it('displays an error when refreshing users after deactivation fails', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockRejectedValueOnce(new Error('Network request failed'))

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        await user.click(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Das Benutzerkonto wurde deaktiviert, aber die Benutzerliste konnte nicht aktualisiert werden.',
        )
    })

    it('displays the administration dashboard heading', async () => {
        renderAdminDashboard()

        await screen.findByRole('table')

        expect(
            screen.getByRole('heading', {
                name: 'Administrationsübersicht',
                level: 1,
            }),
        ).toBeInTheDocument()
    })

    it('displays the total number of registered users', async () => {
        renderAdminDashboard()

        const statistics = await screen.findByRole('region', {
            name: 'Benutzerstatistiken',
        })

        expect(
            within(statistics).getByRole('group', {
                name: 'Nutzer gesamt',
            }),
        ).toHaveTextContent('3')
    })

    it('displays the number of registered citizens', async () => {
        renderAdminDashboard()

        const statistics = await screen.findByRole('region', {
            name: 'Benutzerstatistiken',
        })

        expect(
            within(statistics).getByRole('group', {
                name: 'Bürger:innen',
            }),
        ).toHaveTextContent('1')
    })

    it('displays the number of registered staff members', async () => {
        renderAdminDashboard()

        const statistics = await screen.findByRole('region', {
            name: 'Benutzerstatistiken',
        })

        expect(
            within(statistics).getByRole('group', {
                name: 'Mitarbeitende',
            }),
        ).toHaveTextContent('1')
    })

    it('displays zero users when the user list is empty', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce([])

        renderAdminDashboard()

        const statistics = await screen.findByRole('region', {
            name: 'Benutzerstatistiken',
        })

        expect(
            within(statistics).getByRole('group', {
                name: 'Nutzer gesamt',
            }),
        ).toHaveTextContent('0')
    })

    it('updates the statistics after a successful role change', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers)
            .mockResolvedValueOnce(
                mockUsers.map((currentUser) =>
                    currentUser.id === 'user-1'
                        ? { ...currentUser, role: 'STAFF' }
                        : currentUser,
                ),
            )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Anna Schmidt',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        await screen.findByRole('status')

        const statistics = screen.getByRole('region', {
            name: 'Benutzerstatistiken',
        })

        expect(
            within(statistics).getByRole('group', {
                name: 'Bürger:innen',
            }),
        ).toHaveTextContent('0')

        expect(
            within(statistics).getByRole('group', {
                name: 'Mitarbeitende',
            }),
        ).toHaveTextContent('2')
    })

    it('prevents administrators from deactivating their own account', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue(undefined)

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Maria Schneider/,
        })

        const deactivateButton = within(row).getByRole('button', {
            name: 'Deaktivieren',
        })

        expect(deactivateButton).toBeDisabled()

        await user.click(deactivateButton)

        expect(patchSpy).not.toHaveBeenCalled()
    })

    it('allows administrators to deactivate other accounts', async () => {
        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        expect(
            within(row).getByRole('button', {
                name: 'Deaktivieren',
            }),
        ).toBeEnabled()
    })

    it('explains why administrators cannot deactivate their own account', async () => {
        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Maria Schneider/,
        })

        expect(
            within(row).getByRole('button', {
                name: 'Deaktivieren',
            }),
        ).toHaveAccessibleDescription(
            'Das eigene Benutzerkonto kann nicht deaktiviert werden.',
        )
    })

    it('disables role selection for the last active administrator', async () => {
        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Maria Schneider',
        })

        expect(roleSelect).toBeDisabled()
    })

    it('explains why the last active administrator cannot be demoted', async () => {
        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Maria Schneider',
        })

        expect(roleSelect).toHaveAccessibleDescription(
            'Mindestens ein aktiver Administrator muss erhalten bleiben.',
        )
    })

    it('allows role changes when another active administrator exists', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) =>
                currentUser.id === 'user-1'
                    ? { ...currentUser, role: 'ADMIN' }
                    : currentUser,
            ),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Maria Schneider',
        })

        expect(roleSelect).toBeEnabled()
    })

    it('does not count inactive administrators as active administrators', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) =>
                currentUser.id === 'user-2'
                    ? { ...currentUser, role: 'ADMIN' }
                    : currentUser,
            ),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Maria Schneider',
        })

        expect(roleSelect).toBeDisabled()
    })

    it('allows role changes for inactive administrators', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) =>
                currentUser.id === 'user-2'
                    ? { ...currentUser, role: 'ADMIN' }
                    : currentUser,
            ),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Thomas Müller',
        })

        expect(roleSelect).toBeEnabled()
    })

    it('displays a specific error when the backend rejects the last admin demotion', async () => {
        const user = userEvent.setup()

        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) =>
                currentUser.id === 'user-1'
                    ? { ...currentUser, role: 'ADMIN' }
                    : currentUser,
            ),
        )

        vi.spyOn(apiClient, 'patch').mockRejectedValueOnce(
            new ApiError(
                'At least one active administrator must remain',
                409,
            ),
        )

        renderAdminDashboard()

        const roleSelect = await screen.findByRole('combobox', {
            name: 'Benutzerrolle von Maria Schneider',
        })

        await user.selectOptions(roleSelect, 'STAFF')

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Mindestens ein aktiver Administrator muss erhalten bleiben.',
        )

        expect(roleSelect).toHaveValue('ADMIN')
    })

    it('prevents deactivation of the last active administrator', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) => {
                if (currentUser.id === 'user-1') {
                    return { ...currentUser, role: 'ADMIN' }
                }

                if (currentUser.id === 'user-3') {
                    return { ...currentUser, role: 'STAFF' }
                }

                return currentUser
            }),
        )

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        expect(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        ).toBeDisabled()
    })

    it('allows deactivation when another active administrator exists', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(
            mockUsers.map((currentUser) =>
                currentUser.id === 'user-1'
                    ? { ...currentUser, role: 'ADMIN' }
                    : currentUser,
            ),
        )

        renderAdminDashboard()

        const row = await screen.findByRole('row', {
            name: /Anna Schmidt/,
        })

        expect(
            within(row).getByRole('button', { name: 'Deaktivieren' }),
        ).toBeEnabled()
    })
})