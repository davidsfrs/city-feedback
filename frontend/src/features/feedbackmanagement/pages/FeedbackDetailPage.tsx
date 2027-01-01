import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import { useAuth } from '../../../shared/auth/useAuth'
import FeedbackComments from '../components/FeedbackComments'
import FeedbackOverviewCard from '../components/FeedbackOverviewCard'
import FeedbackStatusTimeline from '../components/FeedbackStatusTimeline'
import FeedbackSubmitterCard from '../components/FeedbackSubmitterCard'
import { useFeedbackDetailData } from '../hooks/useFeedbackDetailData'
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

    const { feedback, categoryName, isLoading, error } = useFeedbackDetailData<Feedback>(
        feedbackId ? `/api/feedbacks/${feedbackId}` : null,
        'Das Anliegen konnte nicht geladen werden.',
    )

    const [profile, setProfile] = useState<UserProfile | null>(null)

    useEffect(() => {
        let isMounted = true

        if (!feedbackId) {
            return () => {
                isMounted = false
            }
        }

        async function loadProfile() {
            try {
                const userProfile = await get<UserProfile>('/api/users/me')

                if (isMounted) {
                    setProfile(userProfile ?? null)
                }
            } catch {
                if (isMounted) {
                    setProfile(null)
                }
            }
        }

        void loadProfile()

        return () => {
            isMounted = false
        }
    }, [feedbackId, get])

    const submitterName = profile
        ? `${profile.firstName} ${profile.lastName}`
        : (user?.email ?? 'Angemeldeter Bürger')

    const submitterEmail = profile?.email ?? user?.email ?? ''

    const submitterInitials = profile
        ? getInitials(`${profile.firstName} ${profile.lastName}`, 'B')
        : (user?.email.charAt(0).toUpperCase() ?? 'B')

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
                        <FeedbackOverviewCard feedback={feedback} categoryName={categoryName} />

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
