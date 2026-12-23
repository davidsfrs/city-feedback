import { useEffect, useState } from 'react'
import {
    ArrowLeft,
    Check,
    Save,
} from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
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
    citizenFirstName: string
    citizenLastName: string
    citizenEmail: string
}

type Category = {
    categoryId: string
    name: string
    description: string
    active: boolean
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

const statusTransitions: Record<
    string,
    { value: string; label: string }[]
> = {
    SUBMITTED: [
        { value: 'UNDER_REVIEW', label: 'Wird geprüft' },
    ],
    UNDER_REVIEW: [
        { value: 'ACCEPTED', label: 'Angenommen' },
        { value: 'REJECTED', label: 'Abgelehnt' },
    ],
    ACCEPTED: [
        { value: 'IN_PROGRESS', label: 'In Bearbeitung' },
    ],
    IN_PROGRESS: [
        { value: 'RESOLVED', label: 'Erledigt' },
    ],
    REJECTED: [],
    RESOLVED: [],
}

function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                statusClasses[status] ??
                'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
        >
            {statusLabels[status] ?? status}
        </span>
    )
}

function StatusTimeline({ status }: { status: string }) {
    const steps =
        status === 'REJECTED'
            ? ['SUBMITTED', 'UNDER_REVIEW', 'REJECTED']
            : [
                'SUBMITTED',
                'UNDER_REVIEW',
                'ACCEPTED',
                'IN_PROGRESS',
                'RESOLVED',
            ]

    const currentIndex = steps.indexOf(status)

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]">
            <div className="mb-5">
                <h2 className="font-bold text-[#172B4D]">
                    Statusverlauf
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                    Aktueller Bearbeitungsstand
                </p>
            </div>

            <div>
                {steps.map((step, index) => {
                    const isCompleted = index < currentIndex
                    const isCurrent = index === currentIndex
                    const isReached = index <= currentIndex

                    return (
                        <div
                            key={step}
                            className="relative flex min-h-16 gap-3"
                        >
                            <div className="flex flex-col items-center">
                                <div
                                    className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full transition ${
                                        isReached
                                            ? 'bg-[#2457A6] text-white'
                                            : 'bg-slate-100 text-slate-400'
                                    } ${
                                        isCurrent
                                            ? 'ring-4 ring-blue-100'
                                            : ''
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check size={14} />
                                    ) : (
                                        <span className="text-[10px] font-bold">
                                            {index + 1}
                                        </span>
                                    )}
                                </div>

                                {index < steps.length - 1 && (
                                    <div
                                        className={`min-h-9 w-0.5 flex-1 ${
                                            isCompleted
                                                ? 'bg-[#2457A6]'
                                                : 'bg-slate-100'
                                        }`}
                                    />
                                )}
                            </div>

                            <div className="pb-5 pt-1">
                                <p
                                    className={`text-xs font-bold ${
                                        isReached
                                            ? 'text-slate-700'
                                            : 'text-slate-400'
                                    }`}
                                >
                                    {statusLabels[step] ?? step}
                                </p>

                                {isCurrent && (
                                    <p className="mt-1 text-[10px] font-medium text-[#2457A6]">
                                        Aktueller Status
                                    </p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

export default function StaffFeedbackDetailPage() {
    const { feedbackId } = useParams<{ feedbackId: string }>()
    const { get, patch } = useAuthenticatedApi()

    const [feedback, setFeedback] = useState<Feedback | null>(null)
    const [categoryName, setCategoryName] = useState(
        'Kategorie nicht verfügbar',
    )

    const [selectedStatus, setSelectedStatus] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isUpdating, setIsUpdating] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [updateError, setUpdateError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadFeedback() {
            if (!feedbackId) {
                setError('Ungültige Anliegen-ID.')
                setIsLoading(false)
                return
            }

            try {
                const data = await get<Feedback>(
                    `/api/staff/feedbacks/${feedbackId}`,
                )

                if (!data) {
                    throw new Error('Feedback not found')
                }

                const categories = await get<Category[]>('/api/categories').catch(() => [])

                if (isMounted) {
                    setFeedback(data)

                    const category = categories?.find(
                        (item) => item.categoryId === data.categoryId,
                    )

                    setCategoryName(
                        category?.name ?? 'Kategorie nicht verfügbar',
                    )
                }
            } catch {
                if (isMounted) {
                    setError(
                        'Das Anliegen konnte nicht geladen werden.',
                    )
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

    const availableTransitions = feedback
        ? statusTransitions[feedback.status] ?? []
        : []

    async function handleStatusUpdate() {
        if (!feedback || !selectedStatus) {
            return
        }

        setIsUpdating(true)
        setUpdateError(null)
        setSuccessMessage(null)

        try {
            const updatedFeedback = await patch<Feedback>(
                `/api/staff/feedbacks/${feedback.id}/status`,
                { status: selectedStatus },
            )

            setFeedback(
                updatedFeedback ?? {
                    ...feedback,
                    status: selectedStatus,
                    updatedAt: new Date().toISOString(),
                },
            )

            setSelectedStatus('')
            setSuccessMessage(
                'Der Status wurde erfolgreich aktualisiert.',
            )
        } catch {
            setUpdateError(
                'Der Status konnte nicht geändert werden.',
            )
        } finally {
            setIsUpdating(false)
        }
    }

    const citizenName = feedback
        ? `${feedback.citizenFirstName} ${feedback.citizenLastName}`
        : 'Bürgerinformationen nicht verfügbar'

    const citizenInitials = feedback
        ? `${feedback.citizenFirstName.charAt(0)}${feedback.citizenLastName.charAt(0)}`.toUpperCase()
        : 'B'

    const citizenEmail = feedback?.citizenEmail ?? ''

    return (
        <div className="mx-auto max-w-5xl">
            <Link
                to="/staff"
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
                    {/* Linke Spalte: Anliegen und Kommentare */}
                    <div className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(23,43,77,.03)] sm:p-8">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="break-all text-xs font-bold uppercase tracking-wider text-slate-400">
                                        {feedback.id}
                                    </p>

                                    <h1 className="mt-2 text-2xl font-bold leading-tight tracking-[-.03em] text-[#172B4D]">
                                        {feedback.title}
                                    </h1>
                                </div>

                                <StatusBadge status={feedback.status} />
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
                                    {new Date(
                                        feedback.createdAt,
                                    ).toLocaleDateString('de-DE')}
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

                    {/* Rechte Spalte: Status und Bürgerinformationen */}
                    <aside className="space-y-6">
                        <StatusTimeline status={feedback.status} />

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]">
                            <h2 className="font-bold text-[#172B4D]">
                                Meldung bearbeiten
                            </h2>

                            <div className="mt-4">
                                <p className="text-xs font-medium text-slate-500">
                                    Aktueller Status
                                </p>

                                <div className="mt-2">
                                    <StatusBadge status={feedback.status} />
                                </div>
                            </div>

                            {availableTransitions.length > 0 ? (
                                <div className="mt-5">
                                    <label
                                        htmlFor="new-status"
                                        className="block text-xs font-semibold text-slate-600"
                                    >
                                        Neuer Status
                                    </label>

                                    <select
                                        id="new-status"
                                        value={selectedStatus}
                                        onChange={(event) =>
                                            setSelectedStatus(event.target.value)
                                        }
                                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="">
                                            Bitte wählen
                                        </option>

                                        {availableTransitions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>

                                    {updateError && (
                                        <p
                                            role="alert"
                                            className="mt-2 text-xs text-red-600"
                                        >
                                            {updateError}
                                        </p>
                                    )}

                                    {successMessage && (
                                        <p
                                            role="status"
                                            className="mt-2 text-xs text-emerald-700"
                                        >
                                            {successMessage}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            void handleStatusUpdate()
                                        }
                                        disabled={
                                            !selectedStatus || isUpdating
                                        }
                                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2457A6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1c4789] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Save size={16} />
                                        {isUpdating
                                            ? 'Wird gespeichert ...'
                                            : 'Status aktualisieren'}
                                    </button>
                                </div>
                            ) : (
                                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                                    Dieser Status ist abgeschlossen. Es sind
                                    keine weiteren Statusänderungen möglich.
                                </p>
                            )}

                            {successMessage &&
                                availableTransitions.length === 0 && (
                                    <p
                                        role="status"
                                        className="mt-3 text-xs text-emerald-700"
                                    >
                                        {successMessage}
                                    </p>
                                )}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]">
                            <h2 className="font-bold text-[#172B4D]">
                                Eingereicht von
                            </h2>

                            <div className="mt-4 flex min-w-0 items-center gap-3">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                                    {citizenInitials}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-slate-700">
                                        {citizenName}
                                    </p>

                                    <p className="truncate text-xs text-slate-400">
                                        {citizenEmail}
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