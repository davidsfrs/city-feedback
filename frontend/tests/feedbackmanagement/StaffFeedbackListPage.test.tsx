import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import StaffFeedbackListPage from '../../src/features/feedbackmanagement/pages/StaffFeedbackListPage'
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

function mockFeedbackRequests(data = feedbacks) {
    return vi.spyOn(apiClient, 'get').mockImplementation(
        async (path) => {
            if (path === '/api/staff/feedbacks') return data as never
            if (path === '/api/categories') return categories as never

            return null
        },
    )
}

function renderStaffFeedbackListPage() {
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
        <MemoryRouter initialEntries={['/staff/feedback']}>
            <AuthProvider>
                <StaffFeedbackListPage />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('StaffFeedbackListPage', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads and displays all feedbacks', async () => {
        const getSpy = mockFeedbackRequests()

        renderStaffFeedbackListPage()

        expect(
            await screen.findByRole('heading', {
                name: 'Feedback verwalten',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Schlagloch in der Hauptstraße'),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Überfüllte Mülleimer'),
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

    it('displays the newest feedbacks first', async () => {
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

        const firstLink = await screen.findByRole('link', {
            name: /Schlagloch in der Hauptstraße/,
        })

        expect(firstLink).toHaveAttribute(
            'href',
            '/staff/feedback/feedback-1',
        )
    })

    it('filters feedbacks by search query', async () => {
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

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
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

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
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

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

    it('searches by citizen ID', async () => {
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

        const searchInput = await screen.findByRole('searchbox', {
            name: 'Anliegen suchen',
        })

        fireEvent.change(searchInput, {
            target: { value: 'citizen-123' },
        })

        expect(
            screen.getAllByRole('link').length,
        ).toBe(6)
    })

    it('resets active filters', async () => {
        mockFeedbackRequests()

        renderStaffFeedbackListPage()

        const statusFilter = await screen.findByRole('combobox', {
            name: 'Status filtern',
        })

        fireEvent.change(statusFilter, {
            target: { value: 'SUBMITTED' },
        })

        fireEvent.change(
            screen.getByRole('searchbox', {
                name: 'Anliegen suchen',
            }),
            {
                target: { value: 'nicht vorhanden' },
            },
        )

        const resetButton = screen.getByRole('button', {
            name: 'Filter zurücksetzen',
        })

        fireEvent.click(resetButton)

        expect(
            await screen.findByText('Überfüllte Mülleimer'),
        ).toBeInTheDocument()

        expect(
            screen.getAllByRole('link').length,
        ).toBe(6)
    })

    it('shows an empty state when no feedbacks exist', async () => {
        mockFeedbackRequests([])

        renderStaffFeedbackListPage()

        expect(
            await screen.findByText(
                'Keine passenden Meldungen gefunden.',
            ),
        ).toBeInTheDocument()
    })

    it('shows an error when loading feedbacks fails', async () => {
        vi.spyOn(apiClient, 'get').mockImplementation(
            async (path) => {
                if (path === '/api/staff/feedbacks') {
                    throw new Error('Network request failed')
                }

                if (path === '/api/categories') {
                    return categories as never
                }

                return null
            },
        )

        renderStaffFeedbackListPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Meldungen konnten nicht geladen werden.',
        )
    })
})
