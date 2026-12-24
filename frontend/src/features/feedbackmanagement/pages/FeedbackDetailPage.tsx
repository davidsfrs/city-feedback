import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import { useAuth } from '../../../shared/auth/useAuth'
import FeedbackComments from '../components/FeedbackComments'
import FeedbackOverviewCard from '../components/FeedbackOverviewCard'
import FeedbackStatusTimeline from '../components/FeedbackStatusTimeline'
import FeedbackSubmitterCard from '../components/FeedbackSubmitterCard'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'
import { getInitials } from '../utils/feedbackUtils'

type UserProfile = {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    accountStatus: string
}

export default function FeedbackDetailPage() {
    const { feedbackId } = useParams<{ feedbackId: string }>()
    const { get } = useAuthenticatedApi()
    const { user } = useAuth()

    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [categoryName, setCategoryName] = useState(
        'Kategorie nicht verfügbar',
    )
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadFeedback() {
            if (!feedbackId) {
                setError('Ungültige Anliegen-ID.')
                setIsLoading(false)
                return
            }

            try {
                const [data, categories, userProfile] = await Promise.all([
                    get<Feedback>(`/api/feedbacks/${feedbackId}`),
                    get<Category[]>('/api/categories').catch(() => []),
                    get<UserProfile>('/api/users/me').catch(() => null),
                ])

                if (!data) {
                    throw new Error('Feedback not found')
                }

                if (isMounted) {
                    setFeedback(data)

                    const category = categories?.find(
                        (item) => item.categoryId === data.categoryId,
                    )

                    setCategoryName(
                        category?.name ?? 'Kategorie nicht verfügbar',
                    )
                    setProfile(userProfile ?? null)
                }
            } catch {
                if (isMounted) {
                    setError('Das Anliegen konnte nicht geladen werden.')
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadFeedback()

        return () => {
            isMounted = false
        }
    }, [feedbackId, get])

    const submitterName = profile
        ? `${profile.firstName} ${profile.lastName}`
        : user?.email ?? 'Angemeldeter Bürger'
    const submitterEmail = profile?.email ?? user?.email ?? ''
    const submitterInitials = profile
        ? getInitials(`${profile.firstName} ${profile.lastName}`, 'B')
        : user?.email.charAt(0).toUpperCase() ?? 'B'

    return (
        <div className="mx-auto max-w-5xl">
            <Link
                to="/citizen"
                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2457A6]"
            >
                <ArrowLeft size={16} />
                Zurück zur Übersicht
            </Link>

            {isLoading && (
                <p role="status" className="text-sm text-slate-500">
                    Anliegen wird geladen ...
                </p>
            )}

            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}

            {feedback && (
                <div className="grid gap-6 xl:grid-cols-[1.65fr_.85fr]">
                    <div className="space-y-6">
                        <FeedbackOverviewCard
                            feedback={feedback}
                            categoryName={categoryName}
                        />

                        <FeedbackComments feedbackId={feedback.id} />
                    </div>

                    <aside className="space-y-6">
                        <FeedbackStatusTimeline status={feedback.status} />

                        <FeedbackSubmitterCard
                            name={submitterName}
                            email={submitterEmail}
                            initials={submitterInitials}
                        />
                    </aside>
                </div>
            )}
        </div>
    )
}
