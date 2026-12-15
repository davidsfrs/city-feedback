import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'

import CreateFeedbackPage from '../../src/features/feedbackmanagement/pages/CreateFeedbackPage'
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
    {
        categoryId: 'category-789',
        name: 'Inaktive Kategorie',
        description: 'Diese Kategorie ist inaktiv',
        active: false,
    },
]

function CurrentPath() {
    const { pathname } = useLocation()

    return <p data-testid="current-path">{pathname}</p>
}

function mockCategories() {
    return vi
        .spyOn(apiClient, 'get')
        .mockResolvedValue(categories as never)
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
        <MemoryRouter initialEntries={['/citizen/feedback/new']}>
            <AuthProvider>
                <CreateFeedbackPage />
                <CurrentPath />
            </AuthProvider>
        </MemoryRouter>,
    )
}

async function fillValidForm() {
    await screen.findByRole('option', {
        name: 'Straßen und Verkehr',
    })

    fireEvent.change(
        screen.getByLabelText('Titel des Anliegens *'),
        {
            target: {
                value: 'Schlagloch in der Wilhelmstraße',
            },
        },
    )

    fireEvent.change(
        screen.getByLabelText('Beschreibung *'),
        {
            target: {
                value: 'Auf der Straße befindet sich ein großes Schlagloch.',
            },
        },
    )

    fireEvent.change(
        screen.getByLabelText('Kategorie *'),
        {
            target: {
                value: 'category-123',
            },
        },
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

    it('loads active categories and displays the Figma-style feedback form', async () => {
        const getSpy = mockCategories()

        renderCreateFeedbackPage()

        expect(
            screen.getByRole('heading', {
                name: 'Neues Anliegen melden',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByText(/Beschreiben Sie Ihr Anliegen möglichst genau/),
        ).toBeInTheDocument()

        expect(
            await screen.findByRole('option', {
                name: 'Straßen und Verkehr',
            }),
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Titel des Anliegens *'),
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Beschreibung *'),
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Kategorie *'),
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Ort'),
        ).not.toBeInTheDocument()

        expect(
            screen.queryByText('Foto'),
        ).not.toBeInTheDocument()

        expect(
            screen.queryByRole('option', {
                name: 'Inaktive Kategorie',
            }),
        ).not.toBeInTheDocument()

        expect(getSpy).toHaveBeenCalledWith(
            '/api/categories',
            'jwt-test-token',
        )
    })

    it('displays the description character counter', async () => {
        mockCategories()

        renderCreateFeedbackPage()

        const description = screen.getByLabelText('Beschreibung *')

        fireEvent.change(description, {
            target: { value: 'Ein Testanliegen' },
        })

        expect(
            screen.getByText('16 / 1.500 Zeichen'),
        ).toBeInTheDocument()
    })

    it('shows validation errors when submitting an empty form', async () => {
        mockCategories()

        const postSpy = vi.spyOn(apiClient, 'post')

        renderCreateFeedbackPage()

        await screen.findByRole('option', {
            name: 'Straßen und Verkehr',
        })

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Anliegen einreichen',
            }),
        )

        expect(
            screen.getByText('Bitte geben Sie einen Titel ein.'),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Bitte beschreiben Sie Ihr Anliegen.'),
        ).toBeInTheDocument()

        expect(
            screen.getByText('Bitte wählen Sie eine Kategorie.'),
        ).toBeInTheDocument()

        expect(postSpy).not.toHaveBeenCalled()
    })

    it('submits feedback and navigates to the citizen dashboard', async () => {
        const postSpy = vi
            .spyOn(apiClient, 'post')
            .mockResolvedValue(null)

        mockCategories()

        renderCreateFeedbackPage()

        await fillValidForm()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Anliegen einreichen',
            }),
        )

        expect(
            await screen.findByText('/citizen'),
        ).toBeInTheDocument()

        expect(postSpy).toHaveBeenCalledWith(
            '/api/feedbacks',
            {
                title: 'Schlagloch in der Wilhelmstraße',
                description:
                    'Auf der Straße befindet sich ein großes Schlagloch.',
                categoryId: 'category-123',
            },
            'jwt-test-token',
        )
    })

    it('shows an error when submitting feedback fails', async () => {
        mockCategories()

        vi.spyOn(apiClient, 'post').mockRejectedValue(
            new Error('Network request failed'),
        )

        renderCreateFeedbackPage()

        await fillValidForm()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Anliegen einreichen',
            }),
        )

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Dein Anliegen konnte nicht eingereicht werden.',
        )
    })

    it('navigates back to the citizen dashboard when cancelling', async () => {
        mockCategories()

        renderCreateFeedbackPage()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Abbrechen',
            }),
        )

        expect(
            await screen.findByText('/citizen'),
        ).toBeInTheDocument()
    })
})
