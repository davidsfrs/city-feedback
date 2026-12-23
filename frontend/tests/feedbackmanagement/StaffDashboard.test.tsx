import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import StaffDashboard from '../../src/features/feedbackmanagement/pages/StaffDashboard'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const categories = [
    {
        categoryId: 'category-1',
        name: 'Straßen und Verkehr',
        description: 'Straßenschäden und Verkehrssicherheit',
        active: true,
    },
    {
        categoryId: 'category-2',
        name: 'Müll und Sauberkeit',
        description: 'Abfall und Verschmutzung',
        active: true,
    },
]

const profile = {
    id: 'staff-123',
    firstName: 'Anna',
    lastName: 'Mitarbeiter',
    email: 'staff@cityfeedback.local',
    role: 'STAFF',
    accountStatus: 'ACTIVE',
}

function createFeedback(
    id: string,
    title: string,
    description: string,
    status: string,
    categoryId: string,
    createdAt: string,
) {
    return {
        id,
        title,
        description,
        createdAt,
        updatedAt: createdAt,
        status,
        citizenId: 'citizen-123',
        categoryId,
    }
}

const feedbacks = [
    createFeedback(
        'feedback-1',
        'Schlagloch in der Hauptstraße',
        'Ein großes Schlagloch befindet sich auf der Fahrbahn.',
        'SUBMITTED',
        'category-1',
        '2026-12-15T10:00:00',
    ),
    createFeedback(
        'feedback-2',
        'Überfüllte Mülleimer',
        'Die Mülleimer im Stadtpark sind seit Tagen voll.',
        'UNDER_REVIEW',
        'category-2',
        '2026-12-14T10:00:00',
    ),
    createFeedback(
        'feedback-3',
        'Beschädigte Parkbank',
        'Eine Parkbank am Spielplatz ist beschädigt.',
        'IN_PROGRESS',
        'category-1',
        '2026-12-13T10:00:00',
    ),
    createFeedback(
        'feedback-4',
        'Defekte Straßenlaterne',
        'Die Straßenbeleuchtung funktioniert nicht.',
        'ACCEPTED',
        'category-1',
        '2026-12-12T10:00:00',
    ),
    createFeedback(
        'feedback-5',
        'Fehlendes Haltestellenschild',
        'Das Haltestellenschild am Marktplatz fehlt.',
        'RESOLVED',
        'category-2',
        '2026-12-11T10:00:00',
    ),
    createFeedback(
        'feedback-6',
        'Anhänger auf Privatgrund',
        'Ein Anhänger blockiert eine private Einfahrt.',
        'REJECTED',
        'category-2',
        '2026-12-10T10:00:00',
    ),
]

function mockDashboardRequests(data = feedbacks) {
    return vi.spyOn(apiClient, 'get').mockImplementation(
        async (path) => {
            if (path === '/api/staff/feedbacks') return data as never
            if (path === '/api/categories') return categories as never
            if (path === '/api/users/me') return profile as never

            return null
        },
    )
}

function renderStaffDashboard() {
    sessionStorage.setItem(
        'cityfeedback.auth',
        JSON.stringify({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId: 'staff-123',
            email: 'staff@cityfeedback.local',
            role: 'STAFF',
        }),
    )

    return render(
        <MemoryRouter initialEntries={['/staff']}>
            <AuthProvider>
                <StaffDashboard />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('StaffDashboard', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads and displays all feedbacks for staff', async () => {
        const getSpy = mockDashboardRequests()

        renderStaffDashboard()

        expect(
            await screen.findByRole('heading', {
                name: 'Guten Morgen, Anna',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Schlagloch in der Hauptstraße'),
        ).toBeInTheDocument()

        expect(
            screen.getAllByText('Straßen und Verkehr').length,
        ).toBeGreaterThan(0)

        expect(getSpy).toHaveBeenCalledWith(
            '/api/staff/feedbacks',
            'jwt-test-token',
        )

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
            'jwt-test-token',
        )

        expect(getSpy).toHaveBeenCalledWith(
            '/api/users/me',
            'jwt-test-token',
        )
    })

    it('calculates the dashboard statistics correctly', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        expect(
            await screen.findByTestId('stat-total'),
        ).toHaveTextContent('6')

        expect(screen.getByTestId('stat-new')).toHaveTextContent('1')
        expect(screen.getByTestId('stat-review')).toHaveTextContent('1')
        expect(screen.getByTestId('stat-progress')).toHaveTextContent('2')
        expect(screen.getByTestId('stat-completed')).toHaveTextContent('2')
    })

    it('displays the newest feedbacks first', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        const firstRow = await screen.findByTestId(
            'feedback-row-feedback-1',
        )

        expect(
            within(firstRow).getByText('Schlagloch in der Hauptstraße'),
        ).toBeInTheDocument()
    })

    it('filters feedbacks by search query', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        const searchInput = await screen.findByRole('searchbox', {
            name: 'Anliegen suchen',
        })

        fireEvent.change(searchInput, {
            target: { value: 'Straßenlaterne' },
        })

        expect(
            screen.getByText('Defekte Straßenlaterne'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Schlagloch in der Hauptstraße'),
        ).not.toBeInTheDocument()
    })

    it('filters feedbacks by status', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        const statusFilter = await screen.findByRole('combobox', {
            name: 'Status filtern',
        })

        fireEvent.change(statusFilter, {
            target: { value: 'SUBMITTED' },
        })

        expect(
            screen.getByText('Schlagloch in der Hauptstraße'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Überfüllte Mülleimer'),
        ).not.toBeInTheDocument()
    })

    it('filters feedbacks by category', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        const categoryFilter = await screen.findByRole('combobox', {
            name: 'Kategorie filtern',
        })

        fireEvent.change(categoryFilter, {
            target: { value: 'category-2' },
        })

        expect(
            screen.getByText('Überfüllte Mülleimer'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Schlagloch in der Hauptstraße'),
        ).not.toBeInTheDocument()
    })

    it('shows an empty state when no feedbacks exist', async () => {
        mockDashboardRequests([])

        renderStaffDashboard()

        expect(
            await screen.findByText('Noch keine Anliegen eingegangen.'),
        ).toBeInTheDocument()

        expect(screen.getByTestId('stat-total')).toHaveTextContent('0')
    })

    it('shows an error when loading feedbacks fails', async () => {
        vi.spyOn(apiClient, 'get').mockImplementation(
            async (path) => {
                if (path === '/api/staff/feedbacks') {
                    throw new Error('Network request failed')
                }

                if (path === '/api/categories') return categories as never
                if (path === '/api/users/me') return profile as never

                return null
            },
        )

        renderStaffDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Anliegen konnten nicht geladen werden.',
        )
    })
})