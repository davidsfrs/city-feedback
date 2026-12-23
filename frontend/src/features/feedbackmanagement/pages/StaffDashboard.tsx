import { useEffect, useMemo, useState } from 'react'
import {
    CheckCircle2,
    Clock3,
    FileText,
    Inbox,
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

type StatCardProps = {
    id: string
    label: string
    value: number
    icon: LucideIcon
    tone?: 'blue' | 'teal' | 'amber' | 'purple' | 'green'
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
    teal: 'bg-teal-50 text-[#168b87]',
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
    action?: React.ReactNode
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

export default function StaffDashboard() {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadDashboard() {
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
                    setError('Die Anliegen konnten nicht geladen werden.')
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
        (feedback) => feedback.status === 'RESOLVED',
    ).length

    return (
        <div>
            <SectionHeader
                title="Übersicht"
                subtitle="Aktueller Stand aller städtischen Anliegen"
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
                    label="Gesamt"
                    value={totalCount}
                    icon={FileText}
                    hint="Alle eingegangenen Anliegen"
                />

                <StatCard
                    id="stat-new"
                    label="Neu"
                    value={newCount}
                    icon={Inbox}
                    tone="blue"
                    hint="Noch nicht geprüft"
                />

                <StatCard
                    id="stat-review"
                    label="Wird geprüft"
                    value={reviewCount}
                    icon={Clock3}
                    tone="amber"
                    hint="Aktuell in Prüfung"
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
                    label="Erledigt"
                    value={completedCount}
                    icon={CheckCircle2}
                    tone="green"
                    hint="Erfolgreich abgeschlossen"
                />
            </div>

            <div className="mt-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                            Aktuelle Meldungen
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Die fünf zuletzt eingegangenen Meldungen
                        </p>
                    </div>

                    <Link
                        to="/staff/feedback"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2457A6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D478A]"
                    >
                        Alle Meldungen
                    </Link>
                </div>

                {!isLoading && !error && (
                    <>
                        {sortedFeedbacks.length === 0 ? (
                            <div className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
                                <div>
                                    <Inbox
                                        className="mx-auto mb-3 text-slate-300"
                                        size={28}
                                    />

                                    <p className="text-sm font-medium text-slate-500">
                                        Noch keine Meldungen eingegangen.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                <div className="hidden grid-cols-[1.7fr_1fr_120px_140px_24px] gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
                                    <span>Anliegen</span>
                                    <span>Kategorie</span>
                                    <span>Eingereicht</span>
                                    <span>Status</span>
                                    <span />
                                </div>

                                {sortedFeedbacks.slice(0, 5).map((feedback) => (
                                    <Link
                                        key={feedback.id}
                                        data-testid={`feedback-row-${feedback.id}`}
                                        to={'/staff/feedback/' + feedback.id}
                                        className="grid gap-3 border-b border-slate-100 px-5 py-4 transition last:border-0 hover:bg-slate-50 md:grid-cols-[1.7fr_1fr_120px_140px_24px] md:items-center md:gap-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-[#172B4D]">
                                                {feedback.title}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                ID · {feedback.id.slice(0, 8)}
                                            </p>
                                        </div>

                                        <div className="text-xs font-medium text-slate-600">
                                            {categoryNames.get(feedback.categoryId) ??
                                                'Kategorie nicht verfügbar'}
                                        </div>

                                        <div className="text-xs text-slate-500">
                                            {new Date(
                                                feedback.createdAt,
                                            ).toLocaleDateString('de-DE')}
                                        </div>

                                        <div>
                                            <StatusBadge status={feedback.status} />
                                        </div>

                                        <div className="hidden text-right text-slate-400 md:block">
                                            →
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
