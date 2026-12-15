import { useEffect, useState } from 'react'
import { ArrowLeft, Check, X } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import { useAuth } from '../../../shared/auth/useAuth'
import FeedbackComments from '../components/FeedbackComments'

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

const statusLabels: Record<string, string> = {
    SUBMITTED: 'Eingereicht',
    UNDER_REVIEW: 'Wird geprüft',
    ACCEPTED: 'Angenommen',
    REJECTED: 'Abgelehnt',
    IN_PROGRESS: 'In Bearbeitung',
    RESOLVED: 'Erledigt',
}

const statusClasses: Record<string, string> = {
    SUBMITTED: 'bg-blue-50 text-blue-700 ring-blue-200',
    UNDER_REVIEW: 'bg-amber-50 text-amber-700 ring-amber-200',
    ACCEPTED: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
    REJECTED: 'bg-red-50 text-red-700 ring-red-200',
    IN_PROGRESS: 'bg-violet-50 text-violet-700 ring-violet-200',
    RESOLVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

const statusSteps = [
    { value: 'SUBMITTED', label: 'Eingereicht' },
    { value: 'UNDER_REVIEW', label: 'Wird geprüft' },
    { value: 'ACCEPTED', label: 'Angenommen' },
    { value: 'IN_PROGRESS', label: 'In Bearbeitung' },
    { value: 'RESOLVED', label: 'Erledigt' },
]

export default function FeedbackDetailPage() {
    const { feedbackId } = useParams<{ feedbackId: string }>()
    const { get } = useAuthenticatedApi()
    const { user } = useAuth()

    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [categoryName, setCategoryName] = useState('Kategorie nicht verfügbar')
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

                    setCategoryName(category?.name ?? 'Kategorie nicht verfügbar')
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
        ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
        : user?.email.charAt(0).toUpperCase() ?? 'B'

    const isRejected = feedback?.status === 'REJECTED'
    const currentStepIndex = isRejected
        ? statusSteps.length
        : statusSteps.findIndex((step) => step.value === feedback?.status)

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
                        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="break-all text-xs font-bold uppercase tracking-wider text-slate-400">
                                        {feedback.id}
                                    </p>

                                    <h1 className="mt-2 text-2xl font-bold leading-tight tracking-[-.03em] text-[#172B4D]">
                                        {feedback.title}
                                    </h1>
                                </div>

                                <span
                                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                                        statusClasses[feedback.status] ??
                                        'bg-slate-100 text-slate-600 ring-slate-200'
                                    }`}
                                >
                                    {statusLabels[feedback.status] ?? feedback.status}
                                </span>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-100 pb-5 text-xs text-slate-500">
                                <span>
                                    <strong className="text-slate-700">
                                        Kategorie:
                                    </strong>{' '}
                                    {categoryName}
                                </span>

                                <span>
                                    <strong className="text-slate-700">
                                        Eingereicht:
                                    </strong>{' '}
                                    {new Date(feedback.createdAt).toLocaleDateString('de-DE')}
                                </span>
                            </div>

                            <h2 className="mt-6 text-sm font-bold text-[#172B4D]">
                                Beschreibung
                            </h2>

                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                {feedback.description}
                            </p>
                        </section>

                        <FeedbackComments feedbackId={feedback.id} />
                    </div>

                    <aside className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-5">
                            <h2 className="font-bold text-[#172B4D]">
                                Statusverlauf
                            </h2>

                            <div className="mt-5">
                                {statusSteps.map((step, index) => {
                                    const completed = index < currentStepIndex
                                    const current = index === currentStepIndex

                                    return (
                                        <div
                                            key={step.value}
                                            className="relative flex min-h-16 gap-3"
                                        >
                                            <div className="flex flex-col items-center">
                                                <div
                                                    className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                                                        completed || current
                                                            ? 'bg-[#2457A6] text-white'
                                                            : 'bg-slate-100 text-slate-400'
                                                    }`}
                                                >
                                                    {completed ? (
                                                        <Check size={14} />
                                                    ) : (
                                                        <span className="text-[10px] font-bold">
                                                            {index + 1}
                                                        </span>
                                                    )}
                                                </div>

                                                {index < statusSteps.length - 1 && (
                                                    <div
                                                        className={`h-full w-0.5 ${
                                                            completed
                                                                ? 'bg-[#2457A6]'
                                                                : 'bg-slate-100'
                                                        }`}
                                                    />
                                                )}
                                            </div>

                                            <div className="pt-1">
                                                <p
                                                    className={`text-xs font-bold ${
                                                        completed || current
                                                            ? 'text-slate-700'
                                                            : 'text-slate-400'
                                                    }`}
                                                >
                                                    {step.label}
                                                </p>

                                                {current && (
                                                    <p className="mt-1 text-[10px] text-slate-400">
                                                        Aktueller Status
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}

                                {isRejected && (
                                    <div className="flex min-h-16 gap-3">
                                        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
                                            <X size={14} />
                                        </div>

                                        <div className="pt-1">
                                            <p className="text-xs font-bold text-red-700">
                                                Abgelehnt
                                            </p>
                                            <p className="mt-1 text-[10px] text-slate-400">
                                                Aktueller Status
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5">
                            <h2 className="font-bold text-[#172B4D]">
                                Eingereicht von
                            </h2>

                            <div className="mt-4 flex min-w-0 items-center gap-3">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                                    {submitterInitials}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-slate-700">
                                        {submitterName}
                                    </p>

                                    <p className="truncate text-xs text-slate-400">
                                        {submitterEmail}
                                    </p>
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>
            )}
        </div>
    )
}