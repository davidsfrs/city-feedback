import { useEffect, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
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

const statusMeta: Record<string, { label: string; className: string }> = {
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
                <Search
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
                    to={`/citizen/feedback/${feedback.id}`}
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
                        {new Date(feedback.createdAt).toLocaleDateString('de-DE')}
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
                    setError(
                        'Deine Anliegen konnten nicht geladen werden.',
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

    const sortedFeedbacks = [...feedbacks].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
    )

    const categoryNames = new Map(
        categories.map((category) => [
            category.categoryId,
            category.name,
        ]),
    )

    const normalizedSearch = search.trim().toLocaleLowerCase('de-DE')

    const filteredFeedbacks = sortedFeedbacks.filter((feedback) => {
        const categoryName =
            categoryNames.get(feedback.categoryId) ?? ''

        const matchesSearch =
            `${feedback.title} ${feedback.id} ${categoryName}`
                .toLocaleLowerCase('de-DE')
                .includes(normalizedSearch)

        const matchesStatus =
            selectedStatus === 'ALL' ||
            feedback.status === selectedStatus

        const matchesCategory =
            selectedCategory === 'ALL' ||
            feedback.categoryId === selectedCategory

        return matchesSearch && matchesStatus && matchesCategory
    })

    const resultLabel =
        filteredFeedbacks.length === 1 ? 'Ergebnis' : 'Ergebnisse'

    return (
        <div>
            <SectionHeader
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
                        />
                    ) : (
                        <EmptyState text="Keine passenden Anliegen gefunden." />
                    )}
                </>
            )}
        </div>
    )
}
