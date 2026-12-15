import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import FeedbackComments from '../../src/features/feedbackmanagement/components/FeedbackComments'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

function renderFeedbackComments() {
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
                <FeedbackComments feedbackId="feedback-123" />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('FeedbackComments', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads comments with author labels and displays the comment count', async () => {
        const comments = [
            {
                id: 'comment-123',
                feedbackId: 'feedback-123',
                authorId: 'staff-123',
                content: 'Wir haben Ihr Anliegen aufgenommen.',
                createdAt: '2026-12-15T10:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments()

        expect(
            await screen.findByText('Wir haben Ihr Anliegen aufgenommen.'),
        ).toBeInTheDocument()

        expect(screen.getByText('Stadtverwaltung')).toBeInTheDocument()
        expect(screen.getByText('1 Beitrag')).toBeInTheDocument()
    })

    it('shows an empty state when no comments exist', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)

        renderFeedbackComments()

        expect(
            await screen.findByText('Noch keine Kommentare vorhanden.'),
        ).toBeInTheDocument()

        expect(screen.getByText('0 Beiträge')).toBeInTheDocument()
    })

    it('submits a comment and displays it as the own comment', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)

        const newComment = {
            id: 'comment-456',
            feedbackId: 'feedback-123',
            authorId: 'citizen-123',
            content: 'Vielen Dank für die Rückmeldung.',
            createdAt: '2026-12-15T11:00:00',
        }

        const postSpy = vi
            .spyOn(apiClient, 'post')
            .mockResolvedValue(newComment as never)

        renderFeedbackComments()

        await screen.findByText('Noch keine Kommentare vorhanden.')

        fireEvent.change(screen.getByLabelText('Kommentar hinzufügen'), {
            target: { value: 'Vielen Dank für die Rückmeldung.' },
        })

        fireEvent.click(
            screen.getByRole('button', { name: 'Kommentar senden' }),
        )

        expect(
            await screen.findByText('Vielen Dank für die Rückmeldung.'),
        ).toBeInTheDocument()

        expect(screen.getByText('Du')).toBeInTheDocument()
        expect(screen.getByText('1 Beitrag')).toBeInTheDocument()

        expect(postSpy).toHaveBeenCalledWith(
            '/api/feedbacks/feedback-123/comments',
            { content: 'Vielen Dank für die Rückmeldung.' },
            'jwt-test-token',
        )
    })

    it('shows an error when loading comments fails', async () => {
        vi.spyOn(apiClient, 'get').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderFeedbackComments()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Kommentare konnten nicht geladen werden.',
        )
    })

    it('shows an error when submitting a comment fails', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)

        vi.spyOn(apiClient, 'post').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderFeedbackComments()

        await screen.findByText('Noch keine Kommentare vorhanden.')

        fireEvent.change(screen.getByLabelText('Kommentar hinzufügen'), {
            target: { value: 'Ein neuer Kommentar.' },
        })

        fireEvent.click(
            screen.getByRole('button', { name: 'Kommentar senden' }),
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Der Kommentar konnte nicht gesendet werden.',
        )
    })
})