import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import CreateFeedbackPage from '../../src/features/feedbackmanagement/pages/CreateFeedbackPage'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { apiClient } from '../../src/shared/api/apiClient'

function CurrentPath() {
    const { pathname } = useLocation()

    return <p data-testid="current-path">{pathname}</p>
}

function renderCreateFeedbackPage() {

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
                <CreateFeedbackPage />
                <CurrentPath />
            </AuthProvider>
        </MemoryRouter>,
    )
}

describe('CreateFeedbackPage', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('loads active categories and displays the feedback form', async () => {
        const categories = [
            {
                categoryId: 'category-123',
                name: 'Straßen und Verkehr',
                description: 'Straßenschäden und Verkehrssicherheit',
                active: true,
            },
        ]

        const getSpy = vi
            .spyOn(apiClient, 'get')
            .mockResolvedValue(categories as never)

        renderCreateFeedbackPage()

        expect(
            screen.getByRole('heading', {
                name: 'Neues Anliegen erstellen',
            }),
        ).toBeInTheDocument()

        expect(
            await screen.findByRole('option', {
                name: 'Straßen und Verkehr',
            }),
        ).toBeInTheDocument()

        expect(screen.getByLabelText('Titel')).toBeInTheDocument()
        expect(screen.getByLabelText('Beschreibung')).toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
            'jwt-test-token',
        )
    })

    it('submits feedback and navigates to the citizen dashboard', async () => {
        const postSpy = vi
            .spyOn(apiClient, 'post')
            .mockResolvedValue(null)

        vi.spyOn(apiClient, 'get').mockResolvedValue([
            {
                categoryId: 'category-123',
                name: 'Straßen und Verkehr',
                description: 'Straßenschäden',
                active: true,
            },
        ] as never)

        renderCreateFeedbackPage()

        await screen.findByRole('option', {
            name: 'Straßen und Verkehr',
        })

        fireEvent.change(screen.getByLabelText('Titel'), {
            target: { value: 'Schlagloch in der Wilhelmstraße' },
        })

        fireEvent.change(screen.getByLabelText('Kategorie'), {
            target: { value: 'category-123' },
        })

        fireEvent.change(screen.getByLabelText('Beschreibung'), {
            target: { value: 'Auf der Straße befindet sich ein großes Schlagloch.' },
        })

        fireEvent.click(
            screen.getByRole('button', { name: 'Anliegen einreichen' }),
        )

        await screen.findByText('/citizen')

        expect(postSpy).toHaveBeenCalledWith(
            '/api/feedbacks',
            {
                title: 'Schlagloch in der Wilhelmstraße',
                description: 'Auf der Straße befindet sich ein großes Schlagloch.',
                categoryId: 'category-123',
            },
            'jwt-test-token',
        )
    })

    it('shows an error when submitting feedback fails', async () => {
        vi.spyOn(apiClient, 'get').mockResolvedValue([
            {
                categoryId: 'category-123',
                name: 'Straßen und Verkehr',
                description: 'Straßenschäden',
                active: true,
            },
        ] as never)

        vi.spyOn(apiClient, 'post').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderCreateFeedbackPage()

        await screen.findByRole('option', {
            name: 'Straßen und Verkehr',
        })

        fireEvent.change(screen.getByLabelText('Titel'), {
            target: { value: 'Schlagloch in der Wilhelmstraße' },
        })

        fireEvent.change(screen.getByLabelText('Kategorie'), {
            target: { value: 'category-123' },
        })

        fireEvent.change(screen.getByLabelText('Beschreibung'), {
            target: { value: 'Ein großes Schlagloch.' },
        })

        fireEvent.click(
            screen.getByRole('button', { name: 'Anliegen einreichen' }),
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Dein Anliegen konnte nicht eingereicht werden.',
        )
    })
})