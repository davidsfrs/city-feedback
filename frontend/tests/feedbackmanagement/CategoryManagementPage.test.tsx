import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import CategoryManagementPage from '../../src/features/feedbackmanagement/pages/CategoryManagementPage'
import type { Category } from '../../src/features/feedbackmanagement/types/category'
import { apiClient } from '../../src/shared/api/apiClient'
import { AuthProvider } from '../../src/shared/auth/AuthProvider'
import { ApiError } from '../../src/shared/api/apiError'

const mockCategories: Category[] = [
    {
        categoryId: 'category-1',
        name: 'Straßen und Verkehr',
        description: 'Schäden an Straßen, Gehwegen und Verkehrsanlagen.',
        active: true,
    },
    {
        categoryId: 'category-2',
        name: 'Müll und Sauberkeit',
        description: 'Abfall, illegale Müllablagerungen und Sauberkeit.',
        active: false,
    },
]

describe('CategoryManagementPage', () => {
    beforeEach(() => {
        sessionStorage.setItem(
            'cityfeedback.auth',
            JSON.stringify({
                token: 'test-token',
                tokenType: 'Bearer',
                userId: 'admin-1',
                email: 'admin@example.com',
                role: 'ADMIN',
            }),
        )

        vi.spyOn(apiClient, 'get').mockResolvedValue(mockCategories)
    })

    afterEach(() => {
        vi.restoreAllMocks()
        sessionStorage.removeItem('cityfeedback.auth')
    })

    function renderCategoryManagementPage() {
        return render(
            <AuthProvider>
                <CategoryManagementPage />
            </AuthProvider>,
        )
    }

    it('loads all categories for the administrator', async () => {
        renderCategoryManagementPage()

        expect(await screen.findByRole('heading', { name: 'Kategorien verwalten' }))
            .toBeInTheDocument()

        expect(apiClient.get).toHaveBeenCalledWith(
            '/api/admin/categories',
            'test-token',
        )
    })

    it('displays active and inactive categories', async () => {
        renderCategoryManagementPage()

        expect(await screen.findByRole('heading', { name: 'Straßen und Verkehr' }))
            .toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Müll und Sauberkeit' }))
            .toBeInTheDocument()
        expect(screen.getByText('Aktiv')).toBeInTheDocument()
        expect(screen.getByText('Inaktiv')).toBeInTheDocument()
    })

    it('displays the number of active categories', async () => {
        renderCategoryManagementPage()

        expect(await screen.findByText('1 aktive Kategorie')).toBeInTheDocument()
    })

    it('displays a loading message while categories are fetched', () => {
        vi.mocked(apiClient.get).mockReturnValueOnce(new Promise(() => {}))

        renderCategoryManagementPage()

        expect(screen.getByRole('status')).toHaveTextContent(
            'Kategorien werden geladen.',
        )
    })

    it('displays an error when loading categories fails', async () => {
        vi.mocked(apiClient.get).mockRejectedValueOnce(
            new Error('Network request failed'),
        )

        renderCategoryManagementPage()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Die Kategorien konnten nicht geladen werden.',
        )
    })

    it('displays an empty state when no categories exist', async () => {
        vi.mocked(apiClient.get).mockResolvedValueOnce([])

        renderCategoryManagementPage()

        expect(await screen.findByText('Es sind noch keine Kategorien vorhanden.'))
            .toBeInTheDocument()
    })

    it('opens the create category dialog', async () => {
        const user = userEvent.setup()
        renderCategoryManagementPage()

        await user.click(
            await screen.findByRole('button', { name: 'Kategorie erstellen' }),
        )

        expect(screen.getByRole('dialog', { name: 'Neue Kategorie' }))
            .toBeInTheDocument()
        expect(screen.getByLabelText('Name')).toBeInTheDocument()
        expect(screen.getByLabelText('Beschreibung')).toBeInTheDocument()
    })

    it('creates a category and adds the response to the list', async () => {
        const user = userEvent.setup()
        const newCategory: Category = {
            categoryId: 'category-3',
            name: 'Straßenbeleuchtung',
            description: 'Defekte oder fehlende Straßenlaternen.',
            active: true,
        }
        const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue(newCategory)

        renderCategoryManagementPage()

        await user.click(
            await screen.findByRole('button', { name: 'Kategorie erstellen' }),
        )
        await user.type(screen.getByLabelText('Name'), 'Straßenbeleuchtung')
        await user.type(
            screen.getByLabelText('Beschreibung'),
            'Defekte oder fehlende Straßenlaternen.',
        )
        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(postSpy).toHaveBeenCalledWith(
            '/api/admin/categories',
            {
                name: 'Straßenbeleuchtung',
                description: 'Defekte oder fehlende Straßenlaternen.',
            },
            'test-token',
        )
        expect(await screen.findByRole('heading', { name: 'Straßenbeleuchtung' }))
            .toBeInTheDocument()
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Die Kategorie wurde erstellt.',
        )
    })

    it('does not create a category with blank fields', async () => {
        const user = userEvent.setup()
        const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue(null)

        renderCategoryManagementPage()

        await user.click(
            await screen.findByRole('button', { name: 'Kategorie erstellen' }),
        )
        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(postSpy).not.toHaveBeenCalled()
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Bitte gib einen Namen und eine Beschreibung ein.',
        )
    })

    it('opens the edit dialog with the selected category data', async () => {
        const user = userEvent.setup()
        renderCategoryManagementPage()

        const categoryHeading = await screen.findByRole('heading', {
            name: 'Straßen und Verkehr',
        })
        const categoryCard = categoryHeading.closest('article')
        expect(categoryCard).not.toBeNull()

        await user.click(
            within(categoryCard as HTMLElement).getByRole('button', {
                name: 'Bearbeiten',
            }),
        )

        expect(screen.getByRole('dialog', { name: 'Kategorie bearbeiten' }))
            .toBeInTheDocument()
        expect(screen.getByLabelText('Name')).toHaveValue('Straßen und Verkehr')
        expect(screen.getByLabelText('Beschreibung')).toHaveValue(
            'Schäden an Straßen, Gehwegen und Verkehrsanlagen.',
        )
    })

    it('updates the selected category', async () => {
        const user = userEvent.setup()
        const updatedCategory: Category = {
            ...mockCategories[0],
            name: 'Straßen, Wege und Verkehr',
        }
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue(updatedCategory)

        renderCategoryManagementPage()

        const categoryHeading = await screen.findByRole('heading', {
            name: 'Straßen und Verkehr',
        })
        const categoryCard = categoryHeading.closest('article') as HTMLElement
        await user.click(
            within(categoryCard).getByRole('button', { name: 'Bearbeiten' }),
        )

        const nameInput = screen.getByLabelText('Name')
        await user.clear(nameInput)
        await user.type(nameInput, 'Straßen, Wege und Verkehr')
        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/categories/category-1',
            {
                name: 'Straßen, Wege und Verkehr',
                description: 'Schäden an Straßen, Gehwegen und Verkehrsanlagen.',
                active: true,
            },
            'test-token',
        )
        expect(await screen.findByRole('heading', {
            name: 'Straßen, Wege und Verkehr',
        })).toBeInTheDocument()
        expect(await screen.findByRole('status')).toHaveTextContent(
            'Die Kategorie wurde aktualisiert.',
        )
    })

    it('deactivates an active category', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue({
            ...mockCategories[0],
            active: false,
        })

        renderCategoryManagementPage()

        const categoryHeading = await screen.findByRole('heading', {
            name: 'Straßen und Verkehr',
        })
        const categoryCard = categoryHeading.closest('article') as HTMLElement
        await user.click(
            within(categoryCard).getByRole('button', { name: 'Deaktivieren' }),
        )

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/categories/category-1',
            { active: false },
            'test-token',
        )
        expect(await within(categoryCard).findByText('Inaktiv')).toBeInTheDocument()
    })

    it('activates an inactive category', async () => {
        const user = userEvent.setup()
        const patchSpy = vi.spyOn(apiClient, 'patch').mockResolvedValue({
            ...mockCategories[1],
            active: true,
        })

        renderCategoryManagementPage()

        const categoryHeading = await screen.findByRole('heading', {
            name: 'Müll und Sauberkeit',
        })
        const categoryCard = categoryHeading.closest('article') as HTMLElement
        await user.click(
            within(categoryCard).getByRole('button', { name: 'Aktivieren' }),
        )

        expect(patchSpy).toHaveBeenCalledWith(
            '/api/admin/categories/category-2',
            { active: true },
            'test-token',
        )
        expect(await within(categoryCard).findByText('Aktiv')).toBeInTheDocument()
    })

    it('displays a useful error when a category name already exists', async () => {
        const user = userEvent.setup()
        vi.spyOn(apiClient, 'post').mockRejectedValueOnce(
            new ApiError('A category with this name already exists.', 409),
        )

        renderCategoryManagementPage()

        await user.click(
            await screen.findByRole('button', { name: 'Kategorie erstellen' }),
        )
        await user.type(screen.getByLabelText('Name'), 'Straßen und Verkehr')
        await user.type(
            screen.getByLabelText('Beschreibung'),
            'Eine weitere Kategorie mit diesem Namen.',
        )
        await user.click(screen.getByRole('button', { name: 'Speichern' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Eine Kategorie mit diesem Namen existiert bereits.',
        )
    })
})
