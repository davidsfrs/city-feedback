import { useEffect, useMemo, useState } from 'react'
import { Inbox } from 'lucide-react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackFilters from '../components/FeedbackFilters'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackTable from '../components/FeedbackTable'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import {
    createCategoryNameMap,
    filterFeedbacks,
} from '../utils/feedbackUtils'

export default function StaffFeedbackListPage() {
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
                    get<Feedback[]>('/api/staff/feedbacks'),
                    get<Category[]>('/api/categories').catch(() => []),
                ])

                if (isMounted) {
                    setFeedbacks(feedbackData ?? [])
                    setCategories(categoryData ?? [])
                }
            } catch {
                if (isMounted) {
                    setError('Die Meldungen konnten nicht geladen werden.')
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
                    [
                        feedback.title,
                        feedback.description,
                        feedback.id,
                        feedback.citizenId,
                        categoryNames.get(feedback.categoryId) ?? '',
                    ].join(' '),
            }),
        [feedbacks, categoryNames, search, selectedStatus, selectedCategory],
    )

    const hasActiveFilters =
        search !== '' ||
        selectedStatus !== 'ALL' ||
        selectedCategory !== 'ALL'

    function resetFilters() {
        setSearch('')
        setSelectedStatus('ALL')
        setSelectedCategory('ALL')
    }

    return (
        <div>
            <FeedbackSectionHeader
                title="Feedback verwalten"
                subtitle="Eingehende Meldungen durchsuchen, prüfen und zuweisen"
            />

            <FeedbackFilters
                search={search}
                selectedStatus={selectedStatus}
                selectedCategory={selectedCategory}
                categories={categories}
                searchPlaceholder="Nach Titel, ID oder Bürger-ID suchen …"
                onSearchChange={setSearch}
                onStatusChange={setSelectedStatus}
                onCategoryChange={setSelectedCategory}
            />

            {isLoading && (
                <p role="status" className="mb-4 text-sm text-slate-500">
                    Meldungen werden geladen ...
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
                        {filteredFeedbacks.length}{' '}
                        {filteredFeedbacks.length === 1
                            ? 'Ergebnis'
                            : 'Ergebnisse'}
                    </p>

                    {filteredFeedbacks.length > 0 ? (
                        <FeedbackTable
                            items={filteredFeedbacks}
                            categoryNames={categoryNames}
                            getDetailPath={(feedback) =>
                                `/staff/feedback/${feedback.id}`
                            }
                            identifierDisplay="full"
                        />
                    ) : (
                        <div className="space-y-3">
                            <FeedbackEmptyState
                                text="Keine passenden Meldungen gefunden."
                                icon={Inbox}
                            />

                            {hasActiveFilters && (
                                <div className="text-center">
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="text-sm font-semibold text-[#2457A6] hover:underline"
                                    >
                                        Filter zurücksetzen
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
