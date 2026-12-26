import {render, screen, waitFor} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfilePage from '../../../src/features/usermanagement/pages/ProfilePage'
import { apiClient } from '../../../src/shared/api/apiClient'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import userEvent from '@testing-library/user-event'

describe('ProfilePage', () => {
    beforeEach(() => {
        sessionStorage.setItem('cityfeedback.auth', JSON.stringify({
            token: 'test-token',
            tokenType: 'Bearer',
            userId: 'user-1',
            email: 'anna@example.com',
            role: 'CITIZEN',
        }))

        vi.spyOn(apiClient, 'get').mockResolvedValue({
            id: 'user-1',
            firstName: 'Anna',
            lastName: 'Schmidt',
            email: 'anna@example.com',
            role: 'CITIZEN',
            accountStatus: 'ACTIVE',
        })
    })

    afterEach(() => {
        vi.restoreAllMocks()
        sessionStorage.removeItem('cityfeedback.auth')
    })

    function renderProfilePage() {
        return render(
            <AuthProvider>
                <ProfilePage />
            </AuthProvider>,
        )
    }

    it('displays the first name of the signed-in user', async () => {
        renderProfilePage()

        expect(await screen.findByLabelText('Vorname')).toHaveValue('Anna')
    })

    it('displays the last name of the signed-in user', async () => {
        renderProfilePage()

        expect(await screen.findByLabelText('Nachname')).toHaveValue('Schmidt')
    })

    it('displays the email address as read-only', async () => {
        renderProfilePage()

        const emailInput = await screen.findByLabelText('E-Mail-Adresse')

        expect(emailInput).toHaveValue('anna@example.com')
        expect(emailInput).toHaveAttribute('readonly')
    })

    it('displays the user role as read-only', async () => {
        renderProfilePage()

        const roleInput = await screen.findByLabelText('Benutzerrolle')

        expect(roleInput).toHaveValue('Bürger')
        expect(roleInput).toHaveAttribute('readonly')
    })

    it('requests the signed-in user profile with the authentication token', async () => {
        renderProfilePage()

        await screen.findByLabelText('Vorname')

        expect(apiClient.get).toHaveBeenCalledWith(
            '/api/users/me',
            'test-token',
        )
    })

    it('displays an error message when loading the profile fails', async () => {
        vi.mocked(apiClient.get).mockRejectedValueOnce(
            new Error('Network request failed'),
        )

        renderProfilePage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Das Profil konnte nicht geladen werden.',
        )
    })

    it('displays an error message when the profile response is empty', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce(null)

        renderProfilePage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Das Profil konnte nicht geladen werden.',
        )
    })

    it.each([
        ['Vorname', 'Maria'],
        ['Nachname', 'Müller'],
    ])('allows the user to edit the %s field', async (label, newValue) => {
        const user = userEvent.setup()

        renderProfilePage()

        const input = await screen.findByLabelText(label)

        await user.clear(input)
        await user.type(input, newValue)

        expect(input).toHaveValue(newValue)
    })

    it('submits only the updated first and last names', async () => {
        const user = userEvent.setup()

        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue({
            id: 'user-1',
            firstName: 'Maria',
            lastName: 'Müller',
            email: 'anna@example.com',
            role: 'CITIZEN',
            accountStatus: 'ACTIVE',
        })

        renderProfilePage()

        const firstNameInput = await screen.findByLabelText('Vorname')
        const lastNameInput = screen.getByLabelText('Nachname')

        await user.clear(firstNameInput)
        await user.type(firstNameInput, 'Maria')

        await user.clear(lastNameInput)
        await user.type(lastNameInput, 'Müller')

        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(patchSpy).toHaveBeenCalledTimes(1)
        expect(patchSpy).toHaveBeenCalledWith(
            '/api/users/me',
            {
                firstName: 'Maria',
                lastName: 'Müller',
            },
            'test-token',
        )
    })

    it('displays the updated profile returned by the backend', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue({
            id: 'user-1',
            firstName: 'Maria',
            lastName: 'Müller',
            email: 'anna@example.com',
            role: 'CITIZEN',
            accountStatus: 'ACTIVE',
        })

        renderProfilePage()

        const firstNameInput = await screen.findByLabelText('Vorname')
        const lastNameInput = screen.getByLabelText('Nachname')

        await user.clear(firstNameInput)
        await user.type(firstNameInput, 'maria')

        await user.clear(lastNameInput)
        await user.type(lastNameInput, 'müller')

        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        await waitFor(() => {
            expect(firstNameInput).toHaveValue('Maria')
            expect(lastNameInput).toHaveValue('Müller')
        })
    })

    it('displays a success message after saving the profile', async () => {
        const user = userEvent.setup()

        vi.spyOn(apiClient, 'patch').mockResolvedValue({
            id: 'user-1',
            firstName: 'Maria',
            lastName: 'Schmidt',
            email: 'anna@example.com',
            role: 'CITIZEN',
            accountStatus: 'ACTIVE',
        })

        renderProfilePage()

        const firstNameInput = await screen.findByLabelText('Vorname')

        await user.clear(firstNameInput)
        await user.type(firstNameInput, 'Maria')

        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Das Profil wurde erfolgreich aktualisiert.',
        )
    })
})