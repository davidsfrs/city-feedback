import { useEffect, useMemo, useState } from 'react'
import { Inbox, Search } from 'lucide-react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackTable from '../components/FeedbackTable'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import { feedbackStatusOptions } from '../utils/feedbackStatus'
import { createCategoryNameMap, sortFeedbackNewestFirst } from '../utils/feedbackUtils'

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

    const filteredFeedbacks = useMemo(() => {
        const normalizedSearch = search.trim().toLocaleLowerCase('de-DE')

        return sortFeedbackNewestFirst(feedbacks).filter((feedback) => {
            const categoryName = categoryNames.get(feedback.categoryId) ?? ''
            const searchableText = [
                feedback.title,
                feedback.description,
                feedback.id,
                feedback.citizenId,
                categoryName,
            ]
                .join(' ')
                .toLocaleLowerCase('de-DE')

            const matchesSearch =
                !normalizedSearch || searchableText.includes(normalizedSearch)
            const matchesStatus =
                selectedStatus === 'ALL' || feedback.status === selectedStatus
            const matchesCategory =
                selectedCategory === 'ALL' ||
                feedback.categoryId === selectedCategory

            return matchesSearch && matchesStatus && matchesCategory
        })
    }, [feedbacks, categoryNames, search, selectedStatus, selectedCategory])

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
                        placeholder="Nach Titel, ID oder Bürger-ID suchen …"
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
