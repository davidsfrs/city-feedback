import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Inbox, Search } from 'lucide-react'
import { Link } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'

type Feedback = {
    id: string
    title: string
    description: string
    createdAt: string
    updatedAt: string
    status: string
    citizenId: string
    categoryId: string
}

type Category = {
    categoryId: string
    name: string
    description: string
    active: boolean
}

const statusMeta: Record<
    string,
    { label: string; className: string }
> = {
    SUBMITTED: {
        label: 'Eingereicht',
        className: 'bg-blue-50 text-blue-700 ring-blue-200',
    },
    UNDER_REVIEW: {
        label: 'Wird geprüft',
        className: 'bg-amber-50 text-amber-700 ring-amber-200',
    },
    ACCEPTED: {
        label: 'Angenommen',
        className: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
    },
    REJECTED: {
        label: 'Abgelehnt',
        className: 'bg-red-50 text-red-700 ring-red-200',
    },
    IN_PROGRESS: {
        label: 'In Bearbeitung',
        className: 'bg-violet-50 text-violet-700 ring-violet-200',
    },
    RESOLVED: {
        label: 'Erledigt',
        className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    },
}

function SectionHeader({
                           title,
                           subtitle,
                       }: {
    title: string
    subtitle: string
}) {
    return (
        <div className="mb-5">
            <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                {title}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
                {subtitle}
            </p>
        </div>
    )
}

function StatusBadge({ status }: { status: string }) {
    const meta = statusMeta[status] ?? {
        label: status,
        className: 'bg-slate-50 text-slate-600 ring-slate-200',
    }

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${meta.className}`}
        >
            {meta.label}
        </span>
    )
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <div>
                <Inbox
                    className="mx-auto mb-3 text-slate-300"
                    size={28}
                />

                <p className="text-sm font-medium text-slate-500">
                    {text}
                </p>
            </div>
        </div>
    )
}

function FeedbackTable({
                           items,
                           categoryNames,
                       }: {
    items: Feedback[]
    categoryNames: Map<string, string>
}) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="hidden grid-cols-[1.7fr_1fr_.8fr_.8fr_40px] gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
                <span>Anliegen</span>
                <span>Kategorie</span>
                <span>Datum</span>
                <span>Status</span>
                <span />
            </div>

            {items.map((feedback) => (
                <Link
                    key={feedback.id}
                    to={`/staff/feedback/${feedback.id}`}
                    className="grid w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-0 hover:bg-slate-50 md:grid-cols-[1.7fr_1fr_.8fr_.8fr_40px] md:items-center md:gap-4"
                >
                    <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#172B4D]">
                            {feedback.title}
                        </div>

                        <div className="mt-1 text-xs text-slate-400">
                            {feedback.id}
                        </div>
                    </div>

                    <div className="text-xs font-medium text-slate-600">
                        {categoryNames.get(feedback.categoryId) ??
                            'Kategorie nicht verfügbar'}
                    </div>

                    <div className="text-xs text-slate-500">
                        {new Date(feedback.createdAt).toLocaleDateString(
                            'de-DE',
                        )}
                    </div>

                    <div>
                        <StatusBadge status={feedback.status} />
                    </div>

                    <ArrowRight
                        size={16}
                        className="hidden text-slate-300 md:block"
                    />
                </Link>
            ))}
        </div>
    )
}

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
                    setError(
                        'Die Meldungen konnten nicht geladen werden.',
                    )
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
        () =>
            new Map(
                categories.map((category) => [
                    category.categoryId,
                    category.name,
                ]),
            ),
        [categories],
    )

    const filteredFeedbacks = useMemo(() => {
        const normalizedSearch = search.trim().toLocaleLowerCase('de-DE')

        return [...feedbacks]
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
            )
            .filter((feedback) => {
                const categoryName =
                    categoryNames.get(feedback.categoryId) ?? ''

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
                    !normalizedSearch ||
                    searchableText.includes(normalizedSearch)

                const matchesStatus =
                    selectedStatus === 'ALL' ||
                    feedback.status === selectedStatus

                const matchesCategory =
                    selectedCategory === 'ALL' ||
                    feedback.categoryId === selectedCategory

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesCategory
                )
            })
    }, [
        feedbacks,
        categoryNames,
        search,
        selectedStatus,
        selectedCategory,
    ])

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
            <SectionHeader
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

                        {Object.entries(statusMeta).map(([key, value]) => (
                            <option key={key} value={key}>
                                {value.label}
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
                        />
                    ) : (
                        <div className="space-y-3">
                            <EmptyState
                                text="Keine passenden Meldungen gefunden."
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
