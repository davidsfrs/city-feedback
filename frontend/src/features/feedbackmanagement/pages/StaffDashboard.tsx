import { useEffect, useMemo, useState } from 'react'
import {
    CheckCircle2,
    Clock3,
    FileText,
    Inbox,
    Settings,
} from 'lucide-react'
import { Link } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import FeedbackEmptyState from '../components/FeedbackEmptyState'
import FeedbackSectionHeader from '../components/FeedbackSectionHeader'
import FeedbackStatCard from '../components/FeedbackStatCard'
import FeedbackTable from '../components/FeedbackTable'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import { createCategoryNameMap, sortFeedbackNewestFirst } from '../utils/feedbackUtils'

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
        () => sortFeedbackNewestFirst(feedbacks),
        [feedbacks],
    )
    const categoryNames = useMemo(
        () => createCategoryNameMap(categories),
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
            <FeedbackSectionHeader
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
                <FeedbackStatCard
                    id="stat-total"
                    label="Gesamt"
                    value={totalCount}
                    icon={FileText}
                    hint="Alle eingegangenen Anliegen"
                />

                <FeedbackStatCard
                    id="stat-new"
                    label="Neu"
                    value={newCount}
                    icon={Inbox}
                    tone="blue"
                    hint="Noch nicht geprüft"
                />

                <FeedbackStatCard
                    id="stat-review"
                    label="Wird geprüft"
                    value={reviewCount}
                    icon={Clock3}
                    tone="amber"
                    hint="Aktuell in Prüfung"
                />

                <FeedbackStatCard
                    id="stat-progress"
                    label="In Bearbeitung"
                    value={inProgressCount}
                    icon={Settings}
                    tone="purple"
                    hint="Angenommen oder in Arbeit"
                />

                <FeedbackStatCard
                    id="stat-completed"
                    label="Erledigt"
                    value={completedCount}
                    icon={CheckCircle2}
                    tone="green"
                    hint="Erfolgreich abgeschlossen"
                />
            </div>

            <div className="mt-8">
                <FeedbackSectionHeader
                    title="Aktuelle Meldungen"
                    subtitle="Die fünf zuletzt eingegangenen Meldungen"
                    action={
                        <Link
                            to="/staff/feedback"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#2457A6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D478A]"
                        >
                            Alle Meldungen
                        </Link>
                    }
                />

                {!isLoading && !error &&
                    (sortedFeedbacks.length > 0 ? (
                        <FeedbackTable
                            items={sortedFeedbacks.slice(0, 5)}
                            categoryNames={categoryNames}
                            getDetailPath={(feedback) =>
                                `/staff/feedback/${feedback.id}`
                            }
                            identifierDisplay="short"
                            testIdPrefix="feedback-row-"
                            compact
                            dateLabel="Eingereicht"
                        />
                    ) : (
                        <FeedbackEmptyState
                            text="Noch keine Meldungen eingegangen."
                            icon={Inbox}
                        />
                    ))}
            </div>
        </div>
    )
}
