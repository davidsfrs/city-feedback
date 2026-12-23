import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'

import StaffFeedbackDetailPage from '../../src/features/feedbackmanagement/pages/StaffFeedbackDetailPage'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

const feedback = {
    id: 'feedback-123',
    title: 'Schlagloch in der Wilhelmstraße',
    description: 'Auf der Straße befindet sich ein großes Schlagloch.',
    createdAt: '2026-12-14T10:00:00',
    updatedAt: '2026-12-14T10:00:00',
    status: 'SUBMITTED',
    citizenId: 'citizen-123',
    categoryId: 'category-123',
    citizenFirstName: 'Max',
    citizenLastName: 'Mustermann',
    citizenEmail: 'max@example.de',
}

const categories = [
    {
        categoryId: 'category-123',
        name: 'Straßen und Verkehr',
        description: 'Straßenschäden und Verkehrssicherheit',
        active: true,
    },
]

function mockRequests(data = feedback) {
    return vi.spyOn(apiClient, 'get').mockImplementation(
        async (path) => {
            if (path === '/api/staff/feedbacks/feedback-123') {
                return data as never
            }

            if (path === '/api/categories') return categories as never

            if (path === '/api/feedbacks/feedback-123/comments') {
                return [] as never
            }

            return null
        },
    )
}

function renderStaffFeedbackDetailPage() {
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
        <MemoryRouter initialEntries={['/staff/feedback/feedback-123']}>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/staff/feedback/:feedbackId"
                        element={<StaffFeedbackDetailPage />}
                    />
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('StaffFeedbackDetailPage', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('displays feedback details and citizen information', async () => {
        const getSpy = mockRequests()

        renderStaffFeedbackDetailPage()

        expect(
            await screen.findByRole('heading', {
                name: 'Schlagloch in der Wilhelmstraße',
            }),
        ).toBeInTheDocument()

        expect(screen.getByText('Straßen und Verkehr')).toBeInTheDocument()
        expect(screen.getByText('Max Mustermann')).toBeInTheDocument()
        expect(screen.getByText('max@example.de')).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/staff/feedbacks/feedback-123',
            'jwt-test-token',
        )

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
            'jwt-test-token',
        )

        expect(getSpy).not.toHaveBeenCalledWith(
            '/api/staff/users/citizen-123',
            'jwt-test-token',
        )
    })

    it('offers only the allowed next status', async () => {
        mockRequests()

        renderStaffFeedbackDetailPage()

        const select = await screen.findByRole('combobox', {
            name: 'Neuer Status',
        })

        expect(
            screen.getByRole('option', { name: 'Wird geprüft' }),
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('option', { name: 'Angenommen' }),
        ).not.toBeInTheDocument()

        expect(select).toHaveValue('')
    })

    it('updates the feedback status successfully', async () => {
        mockRequests()

        const updatedFeedback = {
            ...feedback,
            status: 'UNDER_REVIEW',
            updatedAt: '2026-12-15T12:00:00',
        }

        const patchSpy = vi
            .spyOn(apiClient, 'patch')
            .mockResolvedValue(updatedFeedback as never)

        renderStaffFeedbackDetailPage()

        const select = await screen.findByRole('combobox', {
            name: 'Neuer Status',
        })

        fireEvent.change(select, {
            target: { value: 'UNDER_REVIEW' },
        })

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Status aktualisieren',
            }),
        )

        expect(
            await screen.findByText('Der Status wurde erfolgreich aktualisiert.'),
        ).toBeInTheDocument()

        expect(
            screen.getAllByText('Wird geprüft').length,
        ).toBeGreaterThan(0)

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/staff/feedbacks/feedback-123/status',
            { status: 'UNDER_REVIEW' },
            'jwt-test-token',
        )
    })

    it.each(['REJECTED', 'RESOLVED'])(
        'does not allow further status changes for %s',
        async (status) => {
            mockRequests({
                ...feedback,
                status,
            })

            renderStaffFeedbackDetailPage()

            expect(
                await screen.findByText(
                    'Dieser Status ist abgeschlossen. Es sind keine weiteren Statusänderungen möglich.',
                ),
            ).toBeInTheDocument()

            expect(
                screen.queryByRole('combobox', {
                    name: 'Neuer Status',
                }),
            ).not.toBeInTheDocument()
        },
    )

    it('shows an error when loading the feedback fails', async () => {
        vi.spyOn(apiClient, 'get').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderStaffFeedbackDetailPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Das Anliegen konnte nicht geladen werden.',
        )
    })

    it('shows an error when the status update fails', async () => {
        mockRequests()

        vi.spyOn(apiClient, 'patch').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderStaffFeedbackDetailPage()

        const select = await screen.findByRole('combobox', {
            name: 'Neuer Status',
        })

        fireEvent.change(select, {
            target: { value: 'UNDER_REVIEW' },
        })

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Status aktualisieren',
            }),
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Der Status konnte nicht geändert werden.',
        )
    })
})
