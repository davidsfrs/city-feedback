import {type FormEvent, useEffect, useState} from 'react'
import {MessageSquare} from 'lucide-react'

import {useAuthenticatedApi} from '../../../shared/api/useAuthenticatedApi'
import {useAuth} from '../../../shared/auth/useAuth'

type FeedbackComment = {
    id: string
    feedbackId: string
    authorId: string
    authorFirstName: string
    authorLastName: string
    authorRole: string
    content: string
    createdAt: string
}

type FeedbackCommentsProps = {
    feedbackId: string
}

export default function FeedbackComments({
                                             feedbackId,
                                         }: FeedbackCommentsProps) {
    const {get, post} = useAuthenticatedApi()
    const {user} = useAuth()

    const [comments, setComments] = useState<FeedbackComment[]>([])
    const [content, setContent] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [submitError, setSubmitError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadComments() {
            setIsLoading(true)
            setLoadError(null)

            try {
                const data = await get<FeedbackComment[]>(
                    `/api/feedbacks/${feedbackId}/comments`,
                )

                if (isMounted) {
                    setComments(data ?? [])
                }
            } catch {
                if (isMounted) {
                    setLoadError(
                        'Die Kommentare konnten nicht geladen werden.',
                    )
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadComments()

        return () => {
            isMounted = false
        }
    }, [feedbackId, get])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const normalizedContent = content.trim()

        if (!normalizedContent) {
            setSubmitError('Bitte gib einen Kommentar ein.')
            return
        }

        setSubmitError(null)
        setIsSubmitting(true)

        try {
            const newComment = await post<FeedbackComment>(
                `/api/feedbacks/${feedbackId}/comments`,
                {content: normalizedContent},
            )

            if (newComment) {
                setComments((current) => [...current, newComment])
            }

            setContent('')
        } catch {
            setSubmitError(
                'Der Kommentar konnte nicht gesendet werden.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5">
                <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                    Kommentare &amp; Updates
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    {comments.length}{' '}
                    {comments.length === 1 ? 'Beitrag' : 'Beiträge'}
                </p>
            </div>

            {isLoading && (
                <p role="status" className="text-sm text-slate-500">
                    Kommentare werden geladen ...
                </p>
            )}

            {loadError && (
                <p role="alert" className="text-sm text-red-600">
                    {loadError}
                </p>
            )}

            {!isLoading && !loadError && comments.length === 0 && (
                <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-400">
                    Noch keine Kommentare vorhanden.
                </div>
            )}

            {!loadError && comments.length > 0 && (
                <div className="space-y-4">
                    {comments.map((comment) => {
                        const isCityStaff =
                            comment.authorRole === 'STAFF' ||
                            comment.authorRole === 'ADMIN'

                        const isOwnComment = comment.authorId === user?.userId

                        const authorName =
                            `${comment.authorFirstName} ${comment.authorLastName}`.trim()

                        const authorInitials =
                            `${comment.authorFirstName.charAt(0)}${comment.authorLastName.charAt(0)}`.toUpperCase()

                        return (
                            <article
                                key={comment.id}
                                className={`rounded-xl p-4 ${
                                    isOwnComment
                                        ? 'ml-5 bg-slate-50'
                                        : 'border border-blue-100 bg-blue-50/60'
                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div
                                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ${
                                                isCityStaff
                                                    ? 'bg-[#2457A6]'
                                                    : 'bg-[#16A6A1]'
                                            }`}
                                        >
                                            {authorInitials || '?'}
                                        </div>

                                        <span className="text-xs font-bold text-slate-700">
                                            {authorName || 'Unbekannt'}
                                        </span>

                                        {isCityStaff && (
                                            <span
                                                className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-semibold text-[#2457A6]">
                                                Stadtverwaltung
                                            </span>
                                        )}
                                    </div>

                                    <span className="text-[10px] text-slate-400">
                                        {new Date(
                                            comment.createdAt,
                                        ).toLocaleString('de-DE', {
                                            dateStyle: 'short',
                                            timeStyle: 'short',
                                        })}
                                    </span>
                                </div>

                                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                    {comment.content}
                                </p>
                            </article>
                        )
                    })}
                </div>
            )}

            <form
                onSubmit={(event) => void handleSubmit(event)}
                className="mt-5"
            >
                <label htmlFor="comment-content" className="sr-only">
                    Kommentar hinzufügen
                </label>

                <textarea
                    id="comment-content"
                    required
                    maxLength={1000}
                    rows={4}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    className="w-full min-h-24 resize-none rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                    placeholder="Kommentar hinzufügen …"
                />

                {submitError && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                        {submitError}
                    </p>
                )}

                <div className="mt-2 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting || !content.trim()}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2457A6] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <MessageSquare size={16}/>

                        {isSubmitting
                            ? 'Wird gesendet ...'
                            : 'Kommentar senden'}
                    </button>
                </div>
            </form>
        </section>
    )
}
