import { useEffect, useMemo, useState } from 'react'
import {
    CheckCircle2,
    Clock3,
    FileText,
    Plus,
    Search,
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
import {
    countFeedbacksByStatus,
    createCategoryNameMap,
    sortFeedbackNewestFirst,
} from '../utils/feedbackUtils'

type UserProfile = {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    accountStatus: string
}

export default function CitizenDashboard() {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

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
                    setError('Deine Anliegen konnten nicht geladen werden.')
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
    const statusCounts = useMemo(
        () => countFeedbacksByStatus(feedbacks),
        [feedbacks],
    )

    const totalFeedbacks = feedbacks.length
    const underReviewCount = statusCounts.get('UNDER_REVIEW') ?? 0
    const inProgressCount =
        (statusCounts.get('ACCEPTED') ?? 0) +
        (statusCounts.get('IN_PROGRESS') ?? 0)
    const resolvedCount = statusCounts.get('RESOLVED') ?? 0

    const visibleFeedbacks = sortedFeedbacks.slice(0, 4)
    const greeting = profile?.firstName
        ? `Guten Morgen, ${profile.firstName}`
        : 'Guten Morgen'

    return (
        <div>
            <FeedbackSectionHeader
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
                <FeedbackStatCard
                    id="stat-total"
                    label="Meine Anliegen"
                    value={totalFeedbacks}
                    icon={FileText}
                    hint="Gesamt eingereicht"
                />

                <FeedbackStatCard
                    id="stat-review"
                    label="Wird geprüft"
                    value={underReviewCount}
                    icon={Clock3}
                    tone="amber"
                    hint="In der ersten Prüfung"
                />

                <FeedbackStatCard
                    id="stat-progress"
                    label="In Bearbeitung"
                    value={inProgressCount}
                    icon={Settings}
                    tone="purple"
                    hint="Bei der Fachabteilung"
                />

                <FeedbackStatCard
                    id="stat-resolved"
                    label="Erledigt"
                    value={resolvedCount}
                    icon={CheckCircle2}
                    tone="green"
                    hint="Erfolgreich abgeschlossen"
                />
            </div>

            <div className="mt-8">
                <FeedbackSectionHeader
                    title="Letzte Anliegen"
                    subtitle="Ihre zuletzt eingereichten Meldungen"
                    action={
                        sortedFeedbacks.length > 4 ? (
                            <Link
                                to="/citizen/feedback"
                                className="text-sm font-bold text-[#2457A6]"
                            >
                                Alle anzeigen
                            </Link>
                        ) : undefined
                    }
                />

                {!isLoading && !error &&
                    (visibleFeedbacks.length > 0 ? (
                        <FeedbackTable
                            items={visibleFeedbacks}
                            categoryNames={categoryNames}
                            getDetailPath={(feedback) =>
                                `/citizen/feedback/${feedback.id}`
                            }
                            identifierDisplay="short"
                        />
                    ) : (
                        <FeedbackEmptyState
                            text="Noch keine Anliegen vorhanden."
                            icon={Search}
                        />
                    ))}
            </div>
        </div>
    )
}
