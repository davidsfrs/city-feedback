import {useEffect, useState} from 'react'
import {ArrowLeft, Save} from 'lucide-react'
import {Link, useParams} from 'react-router'

import {useAuthenticatedApi} from '../../../shared/api/useAuthenticatedApi'
import FeedbackComments from '../components/FeedbackComments'
import FeedbackOverviewCard from '../components/FeedbackOverviewCard'
import FeedbackStatusBadge from '../components/FeedbackStatusBadge'
import FeedbackStatusTimeline from '../components/FeedbackStatusTimeline'
import FeedbackSubmitterCard from '../components/FeedbackSubmitterCard'
import type {Category} from '../types/category'
import type {StaffFeedback} from '../types/feedback'
import {feedbackStatusTransitions} from '../utils/feedbackStatus'
import {getInitials} from '../utils/feedbackUtils'

export default function StaffFeedbackDetailPage() {
    const {feedbackId} = useParams<{ feedbackId: string }>()
    const {get, patch} = useAuthenticatedApi()

    const [feedback, setFeedback] = useState<StaffFeedback | null>(null)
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
                const data = await get<StaffFeedback>(
                    `/api/staff/feedbacks/${feedbackId}`,
                )

                if (!data) {
                    throw new Error('Feedback not found')
                }

                const categories = await get<Category[]>('/api/categories').catch(
                    () => [],
                )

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

    const availableTransitions = feedback
        ? feedbackStatusTransitions[feedback.status] ?? []
        : []

    async function handleStatusUpdate() {
        if (!feedback || !selectedStatus) {
            return
        }

        setIsUpdating(true)
        setUpdateError(null)
        setSuccessMessage(null)

        try {
            const updatedFeedback = await patch<StaffFeedback>(
                `/api/staff/feedbacks/${feedback.id}/status`,
                {status: selectedStatus},
            )

            setFeedback(
                updatedFeedback ?? {
                    ...feedback,
                    status: selectedStatus,
                    updatedAt: new Date().toISOString(),
                },
            )

            setSelectedStatus('')
            setSuccessMessage('Der Status wurde erfolgreich aktualisiert.')
        } catch {
            setUpdateError('Der Status konnte nicht geändert werden.')
        } finally {
            setIsUpdating(false)
        }
    }

    const citizenName = feedback
        ? `${feedback.citizenFirstName} ${feedback.citizenLastName}`
        : 'Bürgerinformationen nicht verfügbar'
    const citizenInitials = feedback
        ? getInitials(
            `${feedback.citizenFirstName} ${feedback.citizenLastName}`,
            'B',
        )
        : 'B'
    const citizenEmail = feedback?.citizenEmail ?? ''

    return (
        <div className="mx-auto max-w-5xl">
            <Link
                to="/staff"
                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2457A6]"
            >
                <ArrowLeft size={16}/>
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
                            className="shadow-[0_1px_2px_rgba(23,43,77,.03)]"
                        />

                        <FeedbackComments feedbackId={feedback.id}/>
                    </div>

                    <aside className="space-y-6">
                        <FeedbackStatusTimeline status={feedback.status}/>

                        <section
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]">
                            <h2 className="font-bold text-[#172B4D]">
                                Meldung bearbeiten
                            </h2>

                            <div className="mt-4">
                                <p className="text-xs font-medium text-slate-500">
                                    Aktueller Status
                                </p>

                                <div className="mt-2">
                                    <FeedbackStatusBadge status={feedback.status}/>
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
                                        <option value="">Bitte wählen</option>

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
                                        onClick={() => void handleStatusUpdate()}
                                        disabled={!selectedStatus || isUpdating}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2457A6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1c4789] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Save size={16}/>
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

                        <FeedbackSubmitterCard
                            name={citizenName}
                            email={citizenEmail}
                            initials={citizenInitials}
                        />
                    </aside>
                </div>
            )}
        </div>
    )
}
