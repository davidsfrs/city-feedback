import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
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
    const [error, setError] = useState<string | null>(null)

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

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError(null)
        setIsSubmitting(true)

        try {
            await post('/api/feedbacks', {
                title,
                description,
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
        <div className="mx-auto max-w-3xl space-y-8">
            <section>
                <h2 className="text-2xl font-bold tracking-tight text-[#172B4D]">
                    Neues Anliegen erstellen
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                    Beschreibe dein Anliegen. Die Stadtverwaltung wird sich darum kümmern.
                </p>
            </section>

            <form
                onSubmit={(event) => void handleSubmit(event)}
                className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
                <div className="space-y-2">
                    <label
                        htmlFor="title"
                        className="block text-sm font-medium text-[#172B4D]"
                    >
                        Titel
                    </label>
                    <input
                        id="title"
                        type="text"
                        required
                        maxLength={150}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Worum geht es?"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="text-xs text-slate-400">
                        Maximal 150 Zeichen.
                    </p>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="category"
                        className="block text-sm font-medium text-[#172B4D]"
                    >
                        Kategorie
                    </label>

                    {isLoading ? (
                        <p role="status" className="text-sm text-slate-500">
                            Kategorien werden geladen ...
                        </p>
                    ) : (
                        <select
                            id="category"
                            required
                            value={categoryId}
                            onChange={(event) => setCategoryId(event.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">Bitte Kategorie auswählen</option>
                            {categories.map((category) => (
                                <option
                                    key={category.categoryId}
                                    value={category.categoryId}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="description"
                        className="block text-sm font-medium text-[#172B4D]"
                    >
                        Beschreibung
                    </label>
                    <textarea
                        id="description"
                        required
                        maxLength={5000}
                        rows={6}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Beschreibe dein Anliegen möglichst genau ..."
                        className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#2457A6] focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="text-xs text-slate-400">
                        Maximal 5000 Zeichen.
                    </p>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-600">
                        {error}
                    </p>
                )}

                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => navigate('/citizen')}
                        className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                        Abbrechen
                    </button>

                    <button
                        type="submit"
                        disabled={isLoading || isSubmitting || categories.length === 0}
                        className="rounded-lg bg-[#2457A6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4789] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting ? 'Wird eingereicht ...' : 'Anliegen einreichen'}
                    </button>
                </div>
            </form>
        </div>
    )
}