import { useEffect, useState, type ReactNode } from 'react'
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    FileText,
    Plus,
    Search,
    Settings,
    type LucideIcon,
} from 'lucide-react'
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
                           action,
                       }: {
    title: string
    subtitle?: string
    action?: ReactNode
}) {
    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                    {title}
                </h2>
                {subtitle && (
                    <p className="mt-1 text-sm text-slate-500">
                        {subtitle}
                    </p>
                )}
            </div>
            {action}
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

function FeedbackTable({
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
                    <Search className="mx-auto mb-3 text-slate-300" size={28} />
                    <p className="text-sm font-medium text-slate-500">
                        Noch keine Anliegen vorhanden.
                    </p>
                </div>
            </div>
        )
    }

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
                            ID · {feedback.id.slice(0, 8)}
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

export default function CitizenDashboard() {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showAllFeedbacks, setShowAllFeedbacks] = useState(false)

    useEffect(() => {
        let isMounted = true

        async function loadDashboard() {
            try {
                const [feedbackData, categoryData, userProfile] =
                    await Promise.all([
                        get<Feedback[]>('/api/feedbacks/me'),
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
                        'Deine Anliegen konnten nicht geladen werden.',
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

    const totalFeedbacks = feedbacks.length

    const underReviewCount = feedbacks.filter(
        (feedback) => feedback.status === 'UNDER_REVIEW',
    ).length

    const inProgressCount = feedbacks.filter(
        (feedback) =>
            feedback.status === 'IN_PROGRESS' ||
            feedback.status === 'ACCEPTED',
    ).length

    const resolvedCount = feedbacks.filter(
        (feedback) => feedback.status === 'RESOLVED',
    ).length

    const visibleFeedbacks = showAllFeedbacks
        ? sortedFeedbacks
        : sortedFeedbacks.slice(0, 4)

    const greeting = profile?.firstName
        ? `Guten Morgen, ${profile.firstName}`
        : 'Guten Morgen'

    return (
        <div>
            <SectionHeader
                title={greeting}
                subtitle="Hier sehen Sie den aktuellen Stand Ihrer Anliegen."
                action={
                    <Link
                        to="/citizen/feedback/new"
                        aria-label="Neues Anliegen erstellen"
                        className="btn-primary"
                    >
                        <Plus size={17} />
                        Neues Anliegen
                    </Link>
                }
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

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    id="stat-total"
                    label="Meine Anliegen"
                    value={totalFeedbacks}
                    icon={FileText}
                    hint="Gesamt eingereicht"
                />

                <StatCard
                    id="stat-review"
                    label="Wird geprüft"
                    value={underReviewCount}
                    icon={Clock3}
                    tone="amber"
                    hint="In der ersten Prüfung"
                />

                <StatCard
                    id="stat-progress"
                    label="In Bearbeitung"
                    value={inProgressCount}
                    icon={Settings}
                    tone="purple"
                    hint="Bei der Fachabteilung"
                />

                <StatCard
                    id="stat-resolved"
                    label="Erledigt"
                    value={resolvedCount}
                    icon={CheckCircle2}
                    tone="green"
                    hint="Erfolgreich abgeschlossen"
                />
            </div>

            <div className="mt-8">
                <SectionHeader
                    title="Letzte Anliegen"
                    subtitle="Ihre zuletzt eingereichten Meldungen"
                    action={
                        sortedFeedbacks.length > 4 ? (
                            <button
                                type="button"
                                aria-expanded={showAllFeedbacks}
                                onClick={() =>
                                    setShowAllFeedbacks((current) => !current)
                                }
                                className="text-sm font-bold text-[#2457A6]"
                            >
                                {showAllFeedbacks
                                    ? 'Weniger anzeigen'
                                    : 'Alle anzeigen'}
                            </button>
                        ) : undefined
                    }
                />

                {!isLoading && !error && (
                    <FeedbackTable
                        items={visibleFeedbacks}
                        categoryNames={categoryNames}
                    />
                )}
            </div>
        </div>
    )
}