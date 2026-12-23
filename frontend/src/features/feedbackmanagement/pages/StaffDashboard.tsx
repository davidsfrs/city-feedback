import { useEffect, useMemo, useState } from 'react'
import {
    CheckCircle2,
    Clock3,
    FileText,
    Search,
    Settings,
    Inbox,
    type LucideIcon,
} from 'lucide-react'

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

type UserProfile = {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    accountStatus: string
}

type StatCardProps = {
    id: string
    label: string
    value: number
    icon: LucideIcon
    tone?: 'blue' | 'amber' | 'purple' | 'green'
    hint?: string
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

const statTones = {
    blue: 'bg-blue-50 text-[#2457A6]',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-violet-50 text-violet-600',
    green: 'bg-emerald-50 text-emerald-600',
}

function StatCard({
                      id,
                      label,
                      value,
                      icon: Icon,
                      tone = 'blue',
                      hint,
                  }: StatCardProps) {
    return (
        <div
            data-testid={id}
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]"
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {label}
                    </p>

                    <p className="mt-2 text-3xl font-bold tracking-tight text-[#172B4D]">
                        {value}
                    </p>
                </div>

                <div
                    className={`grid h-11 w-11 place-items-center rounded-xl ${statTones[tone]}`}
                >
                    <Icon size={21} />
                </div>
            </div>

            {hint && (
                <p className="mt-3 text-xs text-slate-400">
                    {hint}
                </p>
            )}
        </div>
    )
}

function SectionHeader({
                           title,
                           subtitle,
                       }: {
    title: string
    subtitle?: string
}) {
    return (
        <div className="mb-5">
            <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                {title}
            </h2>

            {subtitle && (
                <p className="mt-1 text-sm text-slate-500">
                    {subtitle}
                </p>
            )}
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

function FeedbackList({
                          items,
                          categoryNames,
                      }: {
    items: Feedback[]
    categoryNames: Map<string, string>
}) {
    if (items.length === 0) {
        return (
            <div className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
                <div>
                    <Inbox
                        className="mx-auto mb-3 text-slate-300"
                        size={28}
                    />

                    <p className="text-sm font-medium text-slate-500">
                        Noch keine Anliegen eingegangen.
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="hidden grid-cols-[1.7fr_1fr_120px_140px] gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
                <span>Anliegen</span>
                <span>Kategorie</span>
                <span>Eingereicht</span>
                <span>Status</span>
            </div>

            {items.map((feedback) => (
                <article
                    key={feedback.id}
                    data-testid={`feedback-row-${feedback.id}`}
                    className="grid gap-3 border-b border-slate-100 px-5 py-4 last:border-0 md:grid-cols-[1.7fr_1fr_120px_140px] md:items-center md:gap-4"
                >
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#172B4D]">
                            {feedback.title}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                            {feedback.description}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                            ID · {feedback.id.slice(0, 8)}
                        </p>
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
                </article>
            ))}
        </div>
    )
}

export default function StaffDashboard() {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [profile, setProfile] = useState<UserProfile | null>(null)

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [categoryFilter, setCategoryFilter] = useState('ALL')

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadDashboard() {
            try {
                const [feedbackData, categoryData, userProfile] =
                    await Promise.all([
                        get<Feedback[]>('/api/staff/feedbacks'),
                        get<Category[]>('/api/categories').catch(() => []),
                        get<UserProfile>('/api/users/me').catch(() => null),
                    ])

                if (isMounted) {
                    setFeedbacks(feedbackData ?? [])
                    setCategories(categoryData ?? [])
                    setProfile(userProfile ?? null)
                }
            } catch {
                if (isMounted) {
                    setError(
                        'Die Anliegen konnten nicht geladen werden.',
                    )
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadDashboard()

        return () => {
            isMounted = false
        }
    }, [get])

    const sortedFeedbacks = useMemo(
        () =>
            [...feedbacks].sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
            ),
        [feedbacks],
    )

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

        return sortedFeedbacks.filter((feedback) => {
            const matchesSearch =
                !normalizedSearch ||
                feedback.title.toLocaleLowerCase('de-DE')
                    .includes(normalizedSearch) ||
                feedback.description.toLocaleLowerCase('de-DE')
                    .includes(normalizedSearch) ||
                feedback.id.toLocaleLowerCase('de-DE')
                    .includes(normalizedSearch)

            const matchesStatus =
                statusFilter === 'ALL' ||
                feedback.status === statusFilter

            const matchesCategory =
                categoryFilter === 'ALL' ||
                feedback.categoryId === categoryFilter

            return matchesSearch && matchesStatus && matchesCategory
        })
    }, [sortedFeedbacks, search, statusFilter, categoryFilter])

    const totalCount = feedbacks.length

    const newCount = feedbacks.filter(
        (feedback) => feedback.status === 'SUBMITTED',
    ).length

    const reviewCount = feedbacks.filter(
        (feedback) => feedback.status === 'UNDER_REVIEW',
    ).length

    const inProgressCount = feedbacks.filter(
        (feedback) =>
            feedback.status === 'ACCEPTED' ||
            feedback.status === 'IN_PROGRESS',
    ).length

    const completedCount = feedbacks.filter(
        (feedback) =>
            feedback.status === 'RESOLVED' ||
            feedback.status === 'REJECTED',
    ).length

    const greeting = profile?.firstName
        ? `Guten Morgen, ${profile.firstName}`
        : 'Guten Morgen'

    const hasActiveFilters =
        search !== '' ||
        statusFilter !== 'ALL' ||
        categoryFilter !== 'ALL'

    const resetFilters = () => {
        setSearch('')
        setStatusFilter('ALL')
        setCategoryFilter('ALL')
    }

    return (
        <div>
            <SectionHeader
                title={greeting}
                subtitle="Hier behalten Sie alle gemeldeten Anliegen im Blick."
            />

            {isLoading && (
                <p role="status" className="mb-5 text-sm text-slate-500">
                    Dashboard wird geladen ...
                </p>
            )}

            {error && (
                <p role="alert" className="mb-5 text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard
                    id="stat-total"
                    label="Alle Anliegen"
                    value={totalCount}
                    icon={FileText}
                    hint="Insgesamt eingegangen"
                />

                <StatCard
                    id="stat-new"
                    label="Neu eingegangen"
                    value={newCount}
                    icon={Inbox}
                    tone="blue"
                    hint="Noch nicht geprüft"
                />

                <StatCard
                    id="stat-review"
                    label="In Prüfung"
                    value={reviewCount}
                    icon={Clock3}
                    tone="amber"
                    hint="Wird aktuell geprüft"
                />

                <StatCard
                    id="stat-progress"
                    label="In Bearbeitung"
                    value={inProgressCount}
                    icon={Settings}
                    tone="purple"
                    hint="Angenommen oder in Arbeit"
                />

                <StatCard
                    id="stat-completed"
                    label="Abgeschlossen"
                    value={completedCount}
                    icon={CheckCircle2}
                    tone="green"
                    hint="Erledigt oder abgelehnt"
                />
            </div>

            <div className="mt-8">
                <SectionHeader
                    title="Alle Anliegen"
                    subtitle={`${filteredFeedbacks.length} von ${totalCount} Anliegen`}
                />

                <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[1.5fr_1fr_1fr]">
                    <div>
                        <label
                            htmlFor="feedback-search"
                            className="mb-1.5 block text-xs font-semibold text-slate-600"
                        >
                            Anliegen suchen
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                id="feedback-search"
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Anliegen oder Beschreibung suchen ..."
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="status-filter"
                            className="mb-1.5 block text-xs font-semibold text-slate-600"
                        >
                            Status filtern
                        </label>

                        <select
                            id="status-filter"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="ALL">Alle Status</option>
                            <option value="SUBMITTED">Eingereicht</option>
                            <option value="UNDER_REVIEW">Wird geprüft</option>
                            <option value="ACCEPTED">Angenommen</option>
                            <option value="IN_PROGRESS">In Bearbeitung</option>
                            <option value="RESOLVED">Erledigt</option>
                            <option value="REJECTED">Abgelehnt</option>
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="category-filter"
                            className="mb-1.5 block text-xs font-semibold text-slate-600"
                        >
                            Kategorie filtern
                        </label>

                        <select
                            id="category-filter"
                            value={categoryFilter}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="ALL">Alle Kategorien</option>

                            {categories.map((category) => (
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

                {!isLoading && !error && (
                    <>
                        {feedbacks.length === 0 ? (
                            <div className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
                                <p className="text-sm font-medium text-slate-500">
                                    Noch keine Anliegen eingegangen.
                                </p>
                            </div>
                        ) : filteredFeedbacks.length === 0 ? (
                            <div className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
                                <div>
                                    <Search
                                        className="mx-auto mb-3 text-slate-300"
                                        size={28}
                                    />

                                    <p className="text-sm font-medium text-slate-500">
                                        Keine passenden Anliegen gefunden.
                                    </p>

                                    {hasActiveFilters && (
                                        <button
                                            type="button"
                                            onClick={resetFilters}
                                            className="mt-3 text-sm font-semibold text-[#2457A6] hover:underline"
                                        >
                                            Filter zurücksetzen
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <FeedbackList
                                items={filteredFeedbacks}
                                categoryNames={categoryNames}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    )
}