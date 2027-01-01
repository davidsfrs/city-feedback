import { useMemo, useState } from 'react'

import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackFilters from '../components/FeedbackFilters'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackTable from '../components/FeedbackTable'
import { useFeedbackListData } from '../hooks/useFeedbackListData'
import { createCategoryNameMap, filterFeedbacks } from '../utils/feedbackUtils'

export default function MyFeedbackPage() {
    const { feedbacks, categories, isLoading, error } = useFeedbackListData(
        '/api/feedbacks/me',
        'Deine Anliegen konnten nicht geladen werden.',
    )

    const [search, setSearch] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('ALL')
    const [selectedCategory, setSelectedCategory] = useState('ALL')

    const categoryNames = useMemo(() => createCategoryNameMap(categories), [categories])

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

    const resultLabel = filteredFeedbacks.length === 1 ? 'Ergebnis' : 'Ergebnisse'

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
                            getDetailPath={(feedback) => `/citizen/feedback/${feedback.id}`}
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
