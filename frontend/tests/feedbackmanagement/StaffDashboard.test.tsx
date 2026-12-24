import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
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

    it('loads and displays the staff overview', async () => {
        const getSpy = mockDashboardRequests()

        renderStaffDashboard()

        expect(
            await screen.findByRole('heading', {
                name: 'Übersicht',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Aktueller Stand aller städtischen Anliegen'),
        ).toBeInTheDocument()

        expect(screen.getByText('Aktuelle Meldungen')).toBeInTheDocument()

        expect(
            screen.getByText('Schlagloch in der Hauptstraße'),
        ).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/staff/feedbacks',
            'jwt-test-token',
        )

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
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
        expect(screen.getByTestId('stat-completed')).toHaveTextContent('1')
    })

    it('displays only the five most recent feedbacks', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        expect(
            await screen.findByTestId('feedback-row-feedback-1'),
        ).toBeInTheDocument()

        expect(
            screen.getByTestId('feedback-row-feedback-5'),
        ).toBeInTheDocument()

        expect(
            screen.queryByTestId('feedback-row-feedback-6'),
        ).not.toBeInTheDocument()
    })

    it('sorts feedbacks by creation date with the newest first', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        const firstFiveRows = await screen.findAllByTestId(
            /^feedback-row-feedback-/,
        )

        expect(
            firstFiveRows.map((row) => row.getAttribute('data-testid')),
        ).toEqual([
            'feedback-row-feedback-1',
            'feedback-row-feedback-2',
            'feedback-row-feedback-3',
            'feedback-row-feedback-4',
            'feedback-row-feedback-5',
        ])

        expect(firstFiveRows[0]).toHaveAttribute(
            'href',
            '/staff/feedback/feedback-1',
        )
    })

    it('provides a link to all feedbacks', async () => {
        mockDashboardRequests()

        renderStaffDashboard()

        expect(
            await screen.findByRole('link', {
                name: /Alle Meldungen/,
            }),
        ).toHaveAttribute('href', '/staff/feedback')
    })

    it('shows an empty state when no feedbacks exist', async () => {
        mockDashboardRequests([])

        renderStaffDashboard()

        expect(
            await screen.findByText('Noch keine Meldungen eingegangen.'),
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

                return null
            },
        )

        renderStaffDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Anliegen konnten nicht geladen werden.',
        )
    })
})
