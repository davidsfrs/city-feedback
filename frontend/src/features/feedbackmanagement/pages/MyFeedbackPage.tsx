import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackTable from '../components/FeedbackTable'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import { feedbackStatusOptions } from '../utils/feedbackStatus'
import { createCategoryNameMap, sortFeedbackNewestFirst } from '../utils/feedbackUtils'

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

    const categoryNames = createCategoryNameMap(categories)
    const sortedFeedbacks = sortFeedbackNewestFirst(feedbacks)
    const normalizedSearch = search.trim().toLocaleLowerCase('de-DE')

    const filteredFeedbacks = sortedFeedbacks.filter((feedback) => {
        const categoryName = categoryNames.get(feedback.categoryId) ?? ''
        const matchesSearch =
            `${feedback.title} ${feedback.id} ${categoryName}`
                .toLocaleLowerCase('de-DE')
                .includes(normalizedSearch)
        const matchesStatus =
            selectedStatus === 'ALL' || feedback.status === selectedStatus
        const matchesCategory =
            selectedCategory === 'ALL' ||
            feedback.categoryId === selectedCategory

        return matchesSearch && matchesStatus && matchesCategory
    })

    const resultLabel =
        filteredFeedbacks.length === 1 ? 'Ergebnis' : 'Ergebnisse'

    return (
        <div>
            <FeedbackSectionHeader
                title="Meine Anliegen"
                subtitle="Alle Ihre Meldungen auf einen Blick"
            />

            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={17}
                        className="absolute left-3 top-3 text-slate-400"
                    />

                    <input
                        type="search"
                        aria-label="Anliegen suchen"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="input pl-10"
                        placeholder="Nach Titel oder ID suchen …"
                    />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 md:flex">
                    <select
                        aria-label="Status filtern"
                        value={selectedStatus}
                        onChange={(event) =>
                            setSelectedStatus(event.target.value)
                        }
                        className="input min-w-40"
                    >
                        <option value="ALL">Alle Status</option>

                        {feedbackStatusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Kategorie filtern"
                        value={selectedCategory}
                        onChange={(event) =>
                            setSelectedCategory(event.target.value)
                        }
                        className="input min-w-44"
                    >
                        <option value="ALL">Alle Kategorien</option>

                        {categories
                            .filter((category) => category.active)
                            .map((category) => (
                                <option
                                    key={category.categoryId}
                                    value={category.categoryId}
                                >
                                    {category.name}
                                </option>
                            ))}
                    </select>
                </div>
            </div>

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
                        <FeedbackEmptyState
                            text="Keine passenden Anliegen gefunden."
                        />
                    )}
                </>
            )}
        </div>
    )
}
