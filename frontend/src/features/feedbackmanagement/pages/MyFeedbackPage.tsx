import { useEffect, useMemo, useState } from 'react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackFilters from '../components/FeedbackFilters'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackTable from '../components/FeedbackTable'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import { createCategoryNameMap, filterFeedbacks } from '../utils/feedbackUtils'

export default function MyFeedbackPage() {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [search, setSearch] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('ALL')
    const [selectedCategory, setSelectedCategory] = useState('ALL')
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadFeedbacks() {
            try {
                const [feedbackData, categoryData] = await Promise.all([
                    get<Feedback[]>('/api/feedbacks/me'),
                    get<Category[]>('/api/categories').catch(() => []),
                ])

                if (isMounted) {
                    setFeedbacks(feedbackData ?? [])
                    setCategories(categoryData ?? [])
                }
            } catch {
                if (isMounted) {
                    setError('Deine Anliegen konnten nicht geladen werden.')
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadFeedbacks()

        return () => {
            isMounted = false
        }
    }, [get])

    const categoryNames = useMemo(
        () => createCategoryNameMap(categories),
        [categories],
    )

    const filteredFeedbacks = useMemo(
        () =>
            filterFeedbacks(feedbacks, {
                search,
                selectedStatus,
                selectedCategory,
                getSearchText: (feedback) =>
                    `${feedback.title} ${feedback.id} ${categoryNames.get(feedback.categoryId) ?? ''}`,
            }),
        [feedbacks, categoryNames, search, selectedStatus, selectedCategory],
    )

    const resultLabel =
        filteredFeedbacks.length === 1 ? 'Ergebnis' : 'Ergebnisse'

    return (
        <div>
            <FeedbackSectionHeader
                title="Meine Anliegen"
                subtitle="Alle Ihre Meldungen auf einen Blick"
            />

            <FeedbackFilters
                search={search}
                selectedStatus={selectedStatus}
                selectedCategory={selectedCategory}
                categories={categories}
                searchPlaceholder="Nach Titel oder ID suchen …"
                onSearchChange={setSearch}
                onStatusChange={setSelectedStatus}
                onCategoryChange={setSelectedCategory}
            />

            {isLoading && (
                <p role="status" className="mb-4 text-sm text-slate-500">
                    Anliegen werden geladen ...
                </p>
            )}

            {error && (
                <p role="alert" className="mb-4 text-sm text-red-600">
                    {error}
                </p>
            )}

            {!isLoading && !error && (
                <>
                    <p className="mb-3 text-xs font-semibold text-slate-400">
                        {filteredFeedbacks.length} {resultLabel}
                    </p>

                    {filteredFeedbacks.length > 0 ? (
                        <FeedbackTable
                            items={filteredFeedbacks}
                            categoryNames={categoryNames}
                            getDetailPath={(feedback) =>
                                `/citizen/feedback/${feedback.id}`
                            }
                            identifierDisplay="full"
                        />
                    ) : (
                        <FeedbackEmptyState text="Keine passenden Anliegen gefunden." />
                    )}
                </>
            )}
        </div>
    )
}
