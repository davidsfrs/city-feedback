import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import MyFeedbackPage from '../../src/features/feedbackmanagement/pages/MyFeedbackPage'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const categories = [
    {
        categoryId: 'category-123',
        name: 'Straßen und Verkehr',
        description: 'Straßenschäden und Verkehrssicherheit',
        active: true,
    },
    {
        categoryId: 'category-456',
        name: 'Müll und Sauberkeit',
        description: 'Müll und Verschmutzung',
        active: true,
    },
]

function createFeedback(
    id: string,
    title: string,
    status: string,
    createdAt: string,
    categoryId = 'category-123',
) {
    return {
        id,
        title,
        description: 'Eine Beschreibung des Anliegens.',
        createdAt,
        updatedAt: createdAt,
        status,
        citizenId: 'citizen-123',
        categoryId,
    }
}

const feedbacks = [
    createFeedback(
        'feedback-5',
        'Defekte Straßenlaterne',
        'RESOLVED',
        '2026-12-15T10:00:00',
    ),
    createFeedback(
        'feedback-4',
        'Überfüllter Mülleimer',
        'IN_PROGRESS',
        '2026-12-14T10:00:00',
        'category-456',
    ),
    createFeedback(
        'feedback-3',
        'Schlagloch in der Straße',
        'ACCEPTED',
        '2026-12-13T10:00:00',
    ),
    createFeedback(
        'feedback-2',
        'Anliegen in Prüfung',
        'UNDER_REVIEW',
        '2026-12-12T10:00:00',
        'category-456',
    ),
    createFeedback(
        'feedback-1',
        'Fehlendes Verkehrsschild',
        'SUBMITTED',
        '2026-12-11T10:00:00',
    ),
]

function mockFeedbackRequests(data = feedbacks) {
    return vi
        .spyOn(apiClient, 'get')
        .mockResolvedValueOnce(data as never)
        .mockResolvedValueOnce(categories as never)
}

function renderMyFeedbackPage() {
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
        <MemoryRouter initialEntries={['/citizen/feedback']}>
            <AuthProvider>
                <MyFeedbackPage />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('MyFeedbackPage', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads and displays all feedbacks of the authenticated citizen', async () => {
        const getSpy = mockFeedbackRequests()

        renderMyFeedbackPage()

        expect(
            await screen.findByRole('heading', {
                name: 'Meine Anliegen',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Alle Ihre Meldungen auf einen Blick'),
        ).toBeInTheDocument()

        expect(
            await screen.findByText('Defekte Straßenlaterne'),
        ).toBeInTheDocument()

        expect(screen.getByText('5 Ergebnisse')).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/feedbacks/me',
            'jwt-test-token',
        )

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
            'jwt-test-token',
        )
    })

    it('filters feedbacks by title', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const searchInput = await screen.findByRole('searchbox', {
            name: 'Anliegen suchen',
        })

        fireEvent.change(searchInput, {
            target: { value: 'Schlagloch' },
        })

        expect(
            screen.getByText('Schlagloch in der Straße'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Defekte Straßenlaterne'),
        ).not.toBeInTheDocument()

        expect(screen.getByText('1 Ergebnis')).toBeInTheDocument()
    })

    it('filters feedbacks by ID', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const searchInput = await screen.findByRole('searchbox', {
            name: 'Anliegen suchen',
        })

        fireEvent.change(searchInput, {
            target: { value: 'feedback-2' },
        })

        expect(
            screen.getByText('Anliegen in Prüfung'),
        ).toBeInTheDocument()

        expect(screen.getByText('1 Ergebnis')).toBeInTheDocument()
    })

    it('filters feedbacks by status', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const statusFilter = await screen.findByRole('combobox', {
            name: 'Status filtern',
        })

        fireEvent.change(statusFilter, {
            target: { value: 'UNDER_REVIEW' },
        })

        expect(
            screen.getByText('Anliegen in Prüfung'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Defekte Straßenlaterne'),
        ).not.toBeInTheDocument()

        expect(screen.getByText('1 Ergebnis')).toBeInTheDocument()
    })

    it('filters feedbacks by category', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const categoryFilter = await screen.findByRole('combobox', {
            name: 'Kategorie filtern',
        })

        fireEvent.change(categoryFilter, {
            target: { value: 'category-456' },
        })

        expect(
            screen.getByText('Überfüllter Mülleimer'),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Anliegen in Prüfung'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Defekte Straßenlaterne'),
        ).not.toBeInTheDocument()

        expect(screen.getByText('2 Ergebnisse')).toBeInTheDocument()
    })

    it('combines status and category filters', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const statusFilter = await screen.findByRole('combobox', {
            name: 'Status filtern',
        })

        const categoryFilter = screen.getByRole('combobox', {
            name: 'Kategorie filtern',
        })

        fireEvent.change(statusFilter, {
            target: { value: 'UNDER_REVIEW' },
        })

        fireEvent.change(categoryFilter, {
            target: { value: 'category-456' },
        })

        expect(
            screen.getByText('Anliegen in Prüfung'),
        ).toBeInTheDocument()

        expect(screen.getByText('1 Ergebnis')).toBeInTheDocument()
    })

    it('shows an empty state when no feedback matches the filters', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        const searchInput = await screen.findByRole('searchbox', {
            name: 'Anliegen suchen',
        })

        fireEvent.change(searchInput, {
            target: { value: 'nicht vorhanden' },
        })

        expect(
            screen.getByText('Keine passenden Anliegen gefunden.'),
        ).toBeInTheDocument()

        expect(screen.getByText('0 Ergebnisse')).toBeInTheDocument()
    })

    it('shows an error when loading feedbacks fails', async () => {
        vi.spyOn(apiClient, 'get')
            .mockRejectedValueOnce(new Error('Network request failed'))
            .mockResolvedValueOnce(categories as never)

        renderMyFeedbackPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Deine Anliegen konnten nicht geladen werden.',
        )
    })

    it('links each feedback to its detail page', async () => {
        mockFeedbackRequests()

        renderMyFeedbackPage()

        expect(
            await screen.findByRole('link', {
                name: /Defekte Straßenlaterne/,
            }),
        ).toHaveAttribute('href', '/citizen/feedback/feedback-5')
    })
})
