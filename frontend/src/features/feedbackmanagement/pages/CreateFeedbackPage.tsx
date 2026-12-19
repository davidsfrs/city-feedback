import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, AlertCircle, Check } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'

type Category = {
    categoryId: string
    name: string
    description: string
    active: boolean
}

export default function CreateFeedbackPage() {
    const { get, post } = useAuthenticatedApi()
    const navigate = useNavigate()

    const [categories, setCategories] = useState<Category[]>([])
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [attempted, setAttempted] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const activeCategories = categories.filter(
        (category) => category.active,
    )

    useEffect(() => {
        let isMounted = true

        async function loadCategories() {
            try {
                const data = await get<Category[]>('/api/categories')

                if (isMounted) {
                    setCategories(data ?? [])
                }
            } catch {
                if (isMounted) {
                    setError('Die Kategorien konnten nicht geladen werden.')
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadCategories()

        return () => {
            isMounted = false
        }
    }, [get])

    const titleIsInvalid = attempted && !title.trim()
    const descriptionIsInvalid = attempted && !description.trim()
    const categoryIsInvalid = attempted && !categoryId

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setAttempted(true)
        setError(null)

        if (
            !title.trim() ||
            !description.trim() ||
            !categoryId ||
            isLoading ||
            activeCategories.length === 0
        ) {
            return
        }

        setIsSubmitting(true)

        try {
            await post('/api/feedbacks', {
                title: title.trim(),
                description: description.trim(),
                categoryId,
            })

            navigate('/citizen')
        } catch {
            setError('Dein Anliegen konnte nicht eingereicht werden.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="mx-auto max-w-3xl">
            <Link
                to="/citizen"
                className="mb-5 flex w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2457A6]"
            >
                <ArrowLeft size={16} />
                Zurück
            </Link>

            <div className="mb-5">
                <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                    Neues Anliegen melden
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Beschreiben Sie Ihr Anliegen möglichst genau.
                    Pflichtfelder sind mit * markiert.
                </p>
            </div>

            <form
                noValidate
                onSubmit={(event) => void handleSubmit(event)}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
                <div className="space-y-6">
                    <div>
                        <label
                            htmlFor="title"
                            className="block text-sm font-bold text-[#172B4D]"
                        >
                            Titel des Anliegens *
                        </label>

                        <input
                            id="title"
                            type="text"
                            required
                            maxLength={150}
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            aria-invalid={titleIsInvalid}
                            aria-describedby={
                                titleIsInvalid ? 'title-error' : undefined
                            }
                            className={`input mt-2 ${
                                titleIsInvalid
                                    ? 'border-red-400 ring-2 ring-red-50'
                                    : ''
                            }`}
                            placeholder="z. B. Defekte Straßenlaterne"
                        />

                        {titleIsInvalid && (
                            <span
                                id="title-error"
                                className="mt-1 flex items-center gap-1 text-xs text-red-600"
                            >
                                <AlertCircle size={12} />
                                Bitte geben Sie einen Titel ein.
                            </span>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="description"
                            className="block text-sm font-bold text-[#172B4D]"
                        >
                            Beschreibung *
                        </label>

                        <textarea
                            id="description"
                            required
                            maxLength={1500}
                            rows={6}
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            aria-invalid={descriptionIsInvalid}
                            aria-describedby="description-counter"
                            className={`input mt-2 min-h-36 resize-none py-3 ${
                                descriptionIsInvalid
                                    ? 'border-red-400'
                                    : ''
                            }`}
                            placeholder="Was ist passiert? Seit wann besteht das Problem?"
                        />

                        <div className="mt-1 flex items-start justify-between gap-3">
                            {descriptionIsInvalid ? (
                                <span
                                    className="flex items-center gap-1 text-xs text-red-600"
                                    role="alert"
                                >
                                    <AlertCircle size={12} />
                                    Bitte beschreiben Sie Ihr Anliegen.
                                </span>
                            ) : (
                                <span />
                            )}

                            <span
                                id="description-counter"
                                className="shrink-0 text-right text-xs font-normal text-slate-400"
                            >
                                {description.length} / 1.500 Zeichen
                            </span>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="category"
                            className="block text-sm font-bold text-[#172B4D]"
                        >
                            Kategorie *
                        </label>

                        <select
                            id="category"
                            required
                            value={categoryId}
                            onChange={(event) =>
                                setCategoryId(event.target.value)
                            }
                            disabled={isLoading || activeCategories.length === 0}
                            aria-invalid={categoryIsInvalid}
                            aria-describedby={
                                categoryIsInvalid
                                    ? 'category-error'
                                    : undefined
                            }
                            className={`input mt-2 ${
                                categoryIsInvalid ? 'border-red-400' : ''
                            }`}
                        >
                            <option value="">
                                {isLoading
                                    ? 'Kategorien werden geladen ...'
                                    : 'Bitte wählen'}
                            </option>

                            {activeCategories.map((category) => (
                                <option
                                    key={category.categoryId}
                                    value={category.categoryId}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        {categoryIsInvalid && (
                            <span
                                id="category-error"
                                className="mt-1 flex items-center gap-1 text-xs text-red-600"
                            >
                                <AlertCircle size={12} />
                                Bitte wählen Sie eine Kategorie.
                            </span>
                        )}
                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="mt-5 text-sm text-red-600"
                    >
                        {error}
                    </p>
                )}

                <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6">
                    <button
                        type="button"
                        onClick={() => navigate('/citizen')}
                        className="btn-secondary"
                    >
                        Abbrechen
                    </button>

                    <button
                        type="submit"
                        disabled={
                            isLoading ||
                            isSubmitting ||
                            activeCategories.length === 0
                        }
                        className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Check size={17} />
                        {isSubmitting
                            ? 'Wird eingereicht ...'
                            : 'Anliegen einreichen'}
                    </button>
                </div>
            </form>
        </div>
    )
}
