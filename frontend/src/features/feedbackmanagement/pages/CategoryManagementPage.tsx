import {useEffect, useState} from 'react'
import {AlertCircle, CheckCircle2, Plus} from 'lucide-react'
import {ApiError} from '../../../shared/api/apiError'
import type {CreateCategoryRequest} from '../api/useAdminCategoriesApi'
import {useAdminCategoriesApi} from '../api/useAdminCategoriesApi'
import CategoryCard from '../components/CategoryCard'
import CategoryFormModal from '../components/CategoryFormModal'
import type {Category} from '../types/category'

function getSaveErrorMessage(error: unknown): string {
    if (
        error instanceof ApiError &&
        error.status === 409 &&
        /category|name/i.test(error.message)
    ) {
        return 'Eine Kategorie mit diesem Namen existiert bereits.'
    }

    return 'Die Kategorie konnte nicht gespeichert werden. Bitte versuche es erneut.'
}

export default function CategoryManagementPage() {
    const {
        getAllCategories,
        createCategory,
        updateCategory,
    } = useAdminCategoriesApi()

    const [categories, setCategories] = useState<Category[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadCategories() {
            try {
                const response = await getAllCategories()

                if (!isMounted) {
                    return
                }

                if (!response) {
                    setLoadError(true)
                    return
                }

                setCategories(response)
                setLoadError(false)
            } catch {
                if (isMounted) {
                    setLoadError(true)
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadCategories()

        return () => {
            isMounted = false
        }
    }, [getAllCategories])

    const activeCategoryCount = categories.filter(
        (category) => category.active,
    ).length

    const activeCategoryLabel =
        activeCategoryCount === 1 ? 'aktive Kategorie' : 'aktive Kategorien'

    function openCreateModal() {
        setEditingCategory(null)
        setSuccessMessage(null)
        setErrorMessage(null)
        setIsModalOpen(true)
    }

    function openEditModal(category: Category) {
        setEditingCategory(category)
        setSuccessMessage(null)
        setErrorMessage(null)
        setIsModalOpen(true)
    }

    function closeModal() {
        if (isSaving) {
            return
        }

        setIsModalOpen(false)
        setEditingCategory(null)
        setErrorMessage(null)
    }

    async function handleSaveCategory(request: CreateCategoryRequest) {
        setIsSaving(true)
        setSuccessMessage(null)
        setErrorMessage(null)

        try {
            if (editingCategory) {
                const updatedCategory = await updateCategory(
                    editingCategory.categoryId,
                    {
                        ...request,
                        active: editingCategory.active,
                    },
                )

                if (!updatedCategory) {
                    setErrorMessage(
                        'Die Kategorie konnte nicht gespeichert werden. Bitte versuche es erneut.',
                    )
                    return
                }

                setCategories((currentCategories) =>
                    currentCategories.map((category) =>
                        category.categoryId === updatedCategory.categoryId
                            ? updatedCategory
                            : category,
                    ),
                )
                setSuccessMessage('Die Kategorie wurde aktualisiert.')
            } else {
                const newCategory = await createCategory(request)

                if (!newCategory) {
                    setErrorMessage(
                        'Die Kategorie konnte nicht gespeichert werden. Bitte versuche es erneut.',
                    )
                    return
                }

                setCategories((currentCategories) => [
                    ...currentCategories,
                    newCategory,
                ])
                setSuccessMessage('Die Kategorie wurde erstellt.')
            }

            setIsModalOpen(false)
            setEditingCategory(null)
        } catch (error) {
            setErrorMessage(getSaveErrorMessage(error))
        } finally {
            setIsSaving(false)
        }
    }

    async function handleToggleActive(category: Category) {
        if (updatingCategoryId) {
            return
        }

        setUpdatingCategoryId(category.categoryId)
        setSuccessMessage(null)
        setErrorMessage(null)

        const nextActiveState = !category.active

        try {
            const updatedCategory = await updateCategory(category.categoryId, {
                active: nextActiveState,
            })

            if (!updatedCategory) {
                setErrorMessage(
                    'Der Status der Kategorie konnte nicht geändert werden.',
                )
                return
            }

            setCategories((currentCategories) =>
                currentCategories.map((currentCategory) =>
                    currentCategory.categoryId === updatedCategory.categoryId
                        ? updatedCategory
                        : currentCategory,
                ),
            )
            setSuccessMessage(
                nextActiveState
                    ? 'Die Kategorie wurde aktiviert.'
                    : 'Die Kategorie wurde deaktiviert.',
            )
        } catch {
            setErrorMessage(
                'Der Status der Kategorie konnte nicht geändert werden.',
            )
        } finally {
            setUpdatingCategoryId(null)
        }
    }

    return (
        <div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#172B4D]">
                        Kategorien verwalten
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {activeCategoryCount} {activeCategoryLabel}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    disabled={isLoading || loadError}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2457A6] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] focus:outline-none focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={17} aria-hidden="true"/>
                    Kategorie erstellen
                </button>
            </div>

            {successMessage && (
                <p
                    role="status"
                    className="mb-5 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                    <CheckCircle2 size={18} className="shrink-0" aria-hidden="true"/>
                    {successMessage}
                </p>
            )}

            {errorMessage && !isModalOpen && (
                <p
                    role="alert"
                    className="mb-5 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    <AlertCircle size={18} className="shrink-0" aria-hidden="true"/>
                    {errorMessage}
                </p>
            )}

            {isLoading && (
                <p
                    role="status"
                    className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
                >
                    Kategorien werden geladen.
                </p>
            )}

            {!isLoading && loadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                    <p role="alert" className="text-sm text-red-700">
                        Die Kategorien konnten nicht geladen werden.
                    </p>
                </div>
            )}

            {!isLoading && !loadError && categories.length === 0 && (
                <div
                    className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                    <div>
                        <p className="text-sm font-semibold text-slate-600">
                            Es sind noch keine Kategorien vorhanden.
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            Erstelle eine Kategorie, damit Anliegen thematisch zugeordnet werden können.
                        </p>
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#2457A6] px-4 text-sm font-bold text-white transition hover:bg-[#1c4789]"
                        >
                            <Plus size={16} aria-hidden="true"/>
                            Kategorie erstellen
                        </button>
                    </div>
                </div>
            )}

            {!isLoading && !loadError && categories.length > 0 && (
                <div className="grid gap-4 lg:grid-cols-2">
                    {categories.map((category) => (
                        <CategoryCard
                            key={category.categoryId}
                            category={category}
                            isUpdating={updatingCategoryId !== null}
                            onEdit={openEditModal}
                            onToggleActive={handleToggleActive}
                        />
                    ))}
                </div>
            )}

            {isModalOpen && (
                <CategoryFormModal
                    category={editingCategory}
                    isSaving={isSaving}
                    errorMessage={errorMessage}
                    onClose={closeModal}
                    onSave={handleSaveCategory}
                />
            )}
        </div>
    )
}
