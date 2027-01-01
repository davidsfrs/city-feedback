import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import AdminDashboard from '../../../src/features/usermanagement/pages/AdminDashboard'
import { apiClient } from '../../../src/shared/api/apiClient'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import type { UserProfile } from '../../../src/features/usermanagement/types/profileTypes'
import type { Category } from '../../../src/features/feedbackmanagement/types/category'
import type { Feedback } from '../../../src/features/feedbackmanagement/types/feedback'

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
        accountStatus: 'ACTIVE',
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

const mockFeedbacks: Feedback[] = Array.from({ length: 12 }, (_, index) => ({
    id: `feedback-${index + 1}`,
    title: `Anliegen ${index + 1}`,
    description: 'Beschreibung',
    createdAt: '2026-12-20T10:00:00',
    updatedAt: '2026-12-20T10:00:00',
    status: 'SUBMITTED',
    citizenId: 'user-1',
    categoryId: 'category-1',
}))

const mockCategories: Category[] = [
    {
        categoryId: 'category-1',
        name: 'Verkehr',
        description: 'Verkehrsprobleme',
        active: true,
    },
    {
        categoryId: 'category-2',
        name: 'Umwelt',
        description: 'Umweltthemen',
        active: true,
    },
    {
        categoryId: 'category-3',
        name: 'Sonstiges',
        description: 'Weitere Themen',
        active: false,
    },
]

describe('AdminDashboard', () => {
    beforeEach(() => {
        sessionStorage.setItem(
            'cityfeedback.auth',
            JSON.stringify({
                token: 'test-token',
                tokenType: 'Bearer',
                userId: 'user-3',
                email: 'maria@example.com',
                role: 'ADMIN',
            }),
        )

        vi.spyOn(apiClient, 'get')
            .mockResolvedValueOnce(mockUsers as never)
            .mockResolvedValueOnce(mockFeedbacks as never)
            .mockResolvedValueOnce(mockCategories as never)
    })

    afterEach(() => {
        vi.restoreAllMocks()
        sessionStorage.removeItem('cityfeedback.auth')
    })

    function renderDashboard() {
        return render(
            <MemoryRouter>
                <AuthProvider>
                    <AdminDashboard />
                </AuthProvider>
            </MemoryRouter>,
        )
    }

    it('displays the Figma-style administration overview heading', async () => {
        renderDashboard()

        expect(
            await screen.findByRole('heading', {
                name: 'Administrationsübersicht',
            }),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Nutzer, Inhalte und Systeme zentral verwalten'),
        ).toBeInTheDocument()
    })

    it('loads user, feedback and category data from the backend', async () => {
        renderDashboard()

        await screen.findByRole('heading', { name: 'Schnellzugriff' })

        expect(apiClient.get).toHaveBeenNthCalledWith(
            1,
            '/api/admin/users',
            'test-token',
        )
        expect(apiClient.get).toHaveBeenNthCalledWith(
            2,
            '/api/staff/feedbacks',
            'test-token',
        )
        expect(apiClient.get).toHaveBeenNthCalledWith(
            3,
            '/api/admin/categories',
            'test-token',
        )
    })

    it('displays all five statistics with values from the backend', async () => {
        renderDashboard()

        const statistics = await screen.findByRole('region', {
            name: 'Administrationsstatistiken',
        })

        expect(
            within(statistics).getByRole('group', { name: 'Nutzer gesamt' }),
        ).toHaveTextContent('3')
        expect(
            within(statistics).getByRole('group', { name: 'Bürger:innen' }),
        ).toHaveTextContent('1')
        expect(
            within(statistics).getByRole('group', { name: 'Mitarbeitende' }),
        ).toHaveTextContent('1')
        expect(
            within(statistics).getByRole('group', { name: 'Anliegen' }),
        ).toHaveTextContent('12')
        expect(
            within(statistics).getByRole('group', { name: 'Aktive Kategorien' }),
        ).toHaveTextContent('2')
    })

    it('shows only Nutzerverwaltung and Kategorien as quick access links', async () => {
        renderDashboard()

        expect(
            await screen.findByRole('link', { name: /Nutzerverwaltung/ }),
        ).toHaveAttribute('href', '/admin/users')
        expect(
            screen.getByRole('link', { name: /Kategorien/ }),
        ).toHaveAttribute('href', '/admin/categories')
        expect(
            screen.queryByRole('link', { name: /Feedback verwalten/ }),
        ).not.toBeInTheDocument()
    })

    it('displays a loading message while the overview data is being fetched', () => {
        vi.mocked(apiClient.get).mockReset()
        vi.mocked(apiClient.get).mockReturnValue(new Promise(() => {}))

        renderDashboard()

        expect(screen.getByRole('status')).toHaveTextContent(
            'Administrationsübersicht wird geladen.',
        )
    })

    it('displays an error when one of the overview requests fails', async () => {
        vi.mocked(apiClient.get).mockReset()
        vi.mocked(apiClient.get)
            .mockResolvedValueOnce(mockUsers as never)
            .mockRejectedValueOnce(new Error('Network request failed'))
            .mockResolvedValueOnce(mockCategories as never)

        renderDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Kennzahlen konnten nicht geladen werden.',
        )
    })
})
