import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'

import FeedbackDetailPage from '../../src/features/feedbackmanagement/pages/FeedbackDetailPage'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const feedback = {
    id: 'feedback-123',
    title: 'Schlagloch in der Wilhelmstraße',
    description: 'Auf der Straße befindet sich ein großes Schlagloch.',
    createdAt: '2026-12-14T10:00:00',
    updatedAt: '2026-12-14T10:00:00',
    status: 'IN_PROGRESS',
    citizenId: 'citizen-123',
    categoryId: 'category-123',
}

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

function renderFeedbackDetailPage() {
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
        <MemoryRouter initialEntries={['/citizen/feedback/feedback-123']}>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/citizen/feedback/:feedbackId"
                        element={<FeedbackDetailPage />}
                    />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('FeedbackDetailPage', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('displays the feedback details and additional information', async () => {
        const getSpy = vi.spyOn(apiClient, 'get').mockImplementation(
            async (path) => {
                if (path === '/api/feedbacks/feedback-123') return feedback as never
                if (path === '/api/categories') return categories as never
                if (path === '/api/users/me') return profile as never
                if (path === '/api/feedbacks/feedback-123/comments') return [] as never
                return null
            },
        )

        renderFeedbackDetailPage()

        expect(
            await screen.findByRole('heading', {
                name: 'Schlagloch in der Wilhelmstraße',
            }),
        ).toBeInTheDocument()

        expect(screen.getByText('Straßen und Verkehr')).toBeInTheDocument()
        expect(screen.getByText('Anna Weber')).toBeInTheDocument()

        expect(
            screen.getByRole('heading', { name: 'Statusverlauf' }),
        ).toBeInTheDocument()

        expect(
            screen.getByRole('heading', { name: 'Eingereicht von' }),
        ).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/feedbacks/feedback-123',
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

    it('shows an error when loading the feedback fails', async () => {
        vi.spyOn(apiClient, 'get').mockImplementation(
            async (path) => {
                if (path === '/api/feedbacks/feedback-123') {
                    throw new Error('Feedback not found')
                }

                return [] as never
            },
        )

        renderFeedbackDetailPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Das Anliegen konnte nicht geladen werden.',
        )
    })

    it('shows rejection after review without showing later status steps', async () => {
        const rejectedFeedback = {
            ...feedback,
            status: 'REJECTED',
        }

        vi.spyOn(apiClient, 'get').mockImplementation(
            async (path) => {
                if (path === '/api/feedbacks/feedback-123') {
                    return rejectedFeedback as never
                }
                if (path === '/api/categories') return categories as never
                if (path === '/api/users/me') return profile as never
                if (path === '/api/feedbacks/feedback-123/comments') {
                    return [] as never
                }
                return null
            },
        )

        renderFeedbackDetailPage()

        expect(
            await screen.findByText('Abgelehnt', { selector: 'p' }),
        ).toBeInTheDocument()

        expect(screen.getByText('Eingereicht')).toBeInTheDocument()
        expect(screen.getByText('Wird geprüft')).toBeInTheDocument()

        expect(screen.queryByText('Angenommen')).not.toBeInTheDocument()
        expect(screen.queryByText('In Bearbeitung')).not.toBeInTheDocument()
        expect(screen.queryByText('Erledigt')).not.toBeInTheDocument()
    })
})