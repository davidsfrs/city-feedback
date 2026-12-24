import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import FeedbackComments from '../../src/features/feedbackmanagement/components/FeedbackComments'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

type RenderOptions = {
    role?: 'CITIZEN' | 'STAFF' | 'ADMIN'
    userId?: string
}

function renderFeedbackComments({
                                    role = 'CITIZEN',
                                    userId = 'citizen-123',
                                }: RenderOptions = {}) {
    sessionStorage.setItem(
        'cityfeedback.auth',
        JSON.stringify({
            token: 'jwt-test-token',
            tokenType: 'Bearer',
            userId,
            email: 'anna.weber@example.de',
            role,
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

    it('loads comments with author names and displays the comment count', async () => {
        const comments = [
            {
                id: 'comment-123',
                feedbackId: 'feedback-123',
                authorId: 'staff-123',
                authorFirstName: 'Max',
                authorLastName: 'Mustermann',
                authorRole: 'STAFF',
                content: 'Wir haben Ihr Anliegen aufgenommen.',
                createdAt: '2026-12-15T10:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments()

        expect(
            await screen.findByText('Wir haben Ihr Anliegen aufgenommen.'),
        ).toBeInTheDocument()

        expect(screen.getByText('Max Mustermann')).toBeInTheDocument()
        expect(screen.getByText('Stadtverwaltung')).toBeInTheDocument()
        expect(screen.getByText('1 Beitrag')).toBeInTheDocument()

        const comment = screen
            .getByText('Wir haben Ihr Anliegen aufgenommen.')
            .closest('article')
        expect(comment).not.toHaveClass('ml-5')
    })

    it('displays and indents the own citizen comment without the city administration badge', async () => {
        const comments = [
            {
                id: 'comment-124',
                feedbackId: 'feedback-123',
                authorId: 'citizen-123',
                authorFirstName: 'Anna',
                authorLastName: 'Weber',
                authorRole: 'CITIZEN',
                content: 'Ich habe den Schaden gemeldet.',
                createdAt: '2026-12-15T10:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments()

        expect(
            await screen.findByText('Ich habe den Schaden gemeldet.'),
        ).toBeInTheDocument()

        expect(screen.getByText('Anna Weber')).toBeInTheDocument()
        expect(
            screen.queryByText('Stadtverwaltung'),
        ).not.toBeInTheDocument()

        const comment = screen
            .getByText('Ich habe den Schaden gemeldet.')
            .closest('article')
        expect(comment).toHaveClass('ml-5')
    })

    it('shows an empty state when no comments exist', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)

        renderFeedbackComments()

        expect(
            await screen.findByText('Noch keine Kommentare vorhanden.'),
        ).toBeInTheDocument()

        expect(screen.getByText('0 Beiträge')).toBeInTheDocument()
    })

    it('submits a comment and displays it as the own indented comment', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([] as never)

        const newComment = {
            id: 'comment-456',
            feedbackId: 'feedback-123',
            authorId: 'citizen-123',
            authorFirstName: 'Anna',
            authorLastName: 'Weber',
            authorRole: 'CITIZEN',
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

        expect(screen.getByText('Anna Weber')).toBeInTheDocument()
        expect(
            screen.queryByText('Stadtverwaltung'),
        ).not.toBeInTheDocument()
        expect(screen.getByText('1 Beitrag')).toBeInTheDocument()

        const comment = screen
            .getByText('Vielen Dank für die Rückmeldung.')
            .closest('article')
        expect(comment).toHaveClass('ml-5')

        expect(postSpy).toHaveBeenCalledWith(
            '/api/feedbacks/feedback-123/comments',
            { content: 'Vielen Dank für die Rückmeldung.' },
            'jwt-test-token',
        )
    })

    it('does not indent a staff comment in the citizen view when it is not the own comment', async () => {
        const comments = [
            {
                id: 'comment-789',
                feedbackId: 'feedback-123',
                authorId: 'staff-123',
                authorFirstName: 'Max',
                authorLastName: 'Mustermann',
                authorRole: 'STAFF',
                content: 'Ihre Meldung wird bearbeitet.',
                createdAt: '2026-12-15T12:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments({ role: 'CITIZEN', userId: 'citizen-123' })

        expect(
            await screen.findByText('Ihre Meldung wird bearbeitet.'),
        ).toBeInTheDocument()

        expect(screen.getByText('Max Mustermann')).toBeInTheDocument()
        expect(screen.getByText('Stadtverwaltung')).toBeInTheDocument()

        const comment = screen
            .getByText('Ihre Meldung wird bearbeitet.')
            .closest('article')
        expect(comment).not.toHaveClass('ml-5')
    })

    it('does not indent a citizen comment in the staff view when it is not the own comment', async () => {
        const comments = [
            {
                id: 'comment-790',
                feedbackId: 'feedback-123',
                authorId: 'citizen-123',
                authorFirstName: 'Anna',
                authorLastName: 'Weber',
                authorRole: 'CITIZEN',
                content: 'Vielen Dank für die Rückmeldung!',
                createdAt: '2026-12-15T10:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments({ role: 'STAFF', userId: 'staff-123' })

        expect(
            await screen.findByText('Vielen Dank für die Rückmeldung!'),
        ).toBeInTheDocument()

        expect(screen.getByText('Anna Weber')).toBeInTheDocument()
        expect(
            screen.queryByText('Stadtverwaltung'),
        ).not.toBeInTheDocument()

        const comment = screen
            .getByText('Vielen Dank für die Rückmeldung!')
            .closest('article')
        expect(comment).not.toHaveClass('ml-5')
    })

    it('indents the own staff comment in the staff view', async () => {
        const comments = [
            {
                id: 'comment-791',
                feedbackId: 'feedback-123',
                authorId: 'staff-123',
                authorFirstName: 'Anna',
                authorLastName: 'Mitarbeiter',
                authorRole: 'STAFF',
                content: 'Die Arbeiten haben begonnen.',
                createdAt: '2026-12-15T13:00:00',
            },
        ]

        vi.spyOn(apiClient, 'get').mockResolvedValue(comments as never)

        renderFeedbackComments({ role: 'STAFF', userId: 'staff-123' })

        expect(
            await screen.findByText('Die Arbeiten haben begonnen.'),
        ).toBeInTheDocument()

        const comment = screen
            .getByText('Die Arbeiten haben begonnen.')
            .closest('article')
        expect(comment).toHaveClass('ml-5')
        expect(screen.getByText('Stadtverwaltung')).toBeInTheDocument()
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
