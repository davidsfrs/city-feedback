import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import CitizenDashboard from '../../src/features/feedbackmanagement/pages/CitizenDashboard'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const categories = [
    {
        categoryId: 'category-123',
        name: 'Straßen und Verkehr',
        description: 'Straßenschäden und Verkehrssicherheit',
        active: true,
    },
]

const profile = {
    id: 'citizen-123',
    firstName: 'Anna',
    lastName: 'Weber',
    email: 'anna.weber@example.de',
    role: 'CITIZEN',
    accountStatus: 'ACTIVE',
}

function createFeedback(
    id: string,
    title: string,
    status: string,
    createdAt: string,
) {
    return {
        id,
        title,
        description: 'Eine Beschreibung des Anliegens.',
        createdAt,
        updatedAt: createdAt,
        status,
        citizenId: 'citizen-123',
        categoryId: 'category-123',
    }
}

const feedbacks = [
    createFeedback('feedback-5', 'Neuestes Anliegen', 'RESOLVED', '2026-12-15T10:00:00'),
    createFeedback('feedback-4', 'Anliegen in Bearbeitung', 'IN_PROGRESS', '2026-12-14T10:00:00'),
    createFeedback('feedback-3', 'Angenommenes Anliegen', 'ACCEPTED', '2026-12-13T10:00:00'),
    createFeedback('feedback-2', 'Anliegen in Prüfung', 'UNDER_REVIEW', '2026-12-12T10:00:00'),
    createFeedback('feedback-1', 'Ältestes Anliegen', 'SUBMITTED', '2026-12-11T10:00:00'),
]

function mockDashboardRequests(data = feedbacks) {
    return vi
        .spyOn(apiClient, 'get')
        .mockResolvedValueOnce(data as never)
        .mockResolvedValueOnce(categories as never)
        .mockResolvedValueOnce(profile as never)
}

function renderCitizenDashboard() {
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
        <MemoryRouter>
            <AuthProvider>
                <CitizenDashboard />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('CitizenDashboard', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads and displays the feedbacks of the authenticated citizen', async () => {
        const getSpy = mockDashboardRequests([feedbacks[0]])

        renderCitizenDashboard()

        expect(
            await screen.findByRole('heading', {
                name: 'Guten Morgen, Anna',
            }),
        ).toBeInTheDocument()

        expect(
            await screen.findByText('Neuestes Anliegen'),
        ).toBeInTheDocument()

        expect(screen.getByText('Straßen und Verkehr')).toBeInTheDocument()

        const feedbackRow = screen.getByRole('link', {
            name: /Neuestes Anliegen/,
        })

        expect(within(feedbackRow).getByText('Erledigt')).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/feedbacks/me',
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

        expect(
            getSpy.mock.calls.filter(
                ([path]) => path === '/api/feedbacks/me',
            ),
        ).toHaveLength(1)
    })

    it('calculates the dashboard statistics from feedback statuses', async () => {
        mockDashboardRequests()

        renderCitizenDashboard()

        expect(
            await screen.findByTestId('stat-total'),
        ).toHaveTextContent('5')

        expect(screen.getByTestId('stat-review')).toHaveTextContent('1')
        expect(screen.getByTestId('stat-progress')).toHaveTextContent('2')
        expect(screen.getByTestId('stat-resolved')).toHaveTextContent('1')
    })

    it('displays the four most recent feedbacks first', async () => {
        mockDashboardRequests()

        renderCitizenDashboard()

        expect(
            await screen.findByText('Neuestes Anliegen'),
        ).toBeInTheDocument()

        expect(screen.getByText('Anliegen in Prüfung')).toBeInTheDocument()

        expect(
            screen.queryByText('Ältestes Anliegen'),
        ).not.toBeInTheDocument()
    })

    it('shows all feedbacks after clicking Alle anzeigen', async () => {
        mockDashboardRequests()

        renderCitizenDashboard()

        const showAllButton = await screen.findByRole('button', {
            name: 'Alle anzeigen',
        })

        fireEvent.click(showAllButton)

        expect(
            screen.getByText('Ältestes Anliegen'),
        ).toBeInTheDocument()
    })

    it('shows an empty state when the citizen has no feedbacks', async () => {
        mockDashboardRequests([])

        renderCitizenDashboard()

        expect(
            await screen.findByText('Noch keine Anliegen vorhanden.'),
        ).toBeInTheDocument()

        expect(screen.getByTestId('stat-total')).toHaveTextContent('0')
    })

    it('shows an error when loading feedbacks fails', async () => {
        vi.spyOn(apiClient, 'get')
            .mockRejectedValueOnce(new Error('Network request failed'))
            .mockResolvedValueOnce(categories as never)
            .mockResolvedValueOnce(profile as never)

        renderCitizenDashboard()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Deine Anliegen konnten nicht geladen werden.',
        )
    })

    it('provides a link to create a new feedback', async () => {
        mockDashboardRequests([])

        renderCitizenDashboard()

        expect(
            await screen.findByRole('link', {
                name: 'Neues Anliegen erstellen',
            }),
        ).toHaveAttribute('href', '/citizen/feedback/new')
    })
})