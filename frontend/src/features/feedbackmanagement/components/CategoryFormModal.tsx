import {type FormEvent, useState} from 'react'
import {X} from 'lucide-react'
import type {Category} from '../types/category'
import type {CreateCategoryRequest} from '../api/useAdminCategoriesApi'

type CategoryFormModalProps = {
    category: Category | null
    isSaving: boolean
    errorMessage: string | null
    onClose: () => void
    onSave: (request: CreateCategoryRequest) => Promise<void>
}

const inputClassName =
    'mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#172B4D] outline-none transition placeholder:text-slate-400 focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50'

export default function CategoryFormModal({
                                              category,
                                              isSaving,
                                              errorMessage,
                                              onClose,
                                              onSave,
                                          }: CategoryFormModalProps) {
    const [name, setName] = useState(category?.name ?? '')
    const [description, setDescription] = useState(category?.description ?? '')
    const [validationError, setValidationError] = useState<string | null>(null)

    const isEditing = category !== null

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setValidationError(null)

        const normalizedName = name.trim()
        const normalizedDescription = description.trim()

        if (!normalizedName || !normalizedDescription) {
            setValidationError(
                'Bitte gib einen Namen und eine Beschreibung ein.',
            )
            return
        }

        if (normalizedName.length > 100) {
            setValidationError('Der Name darf höchstens 100 Zeichen enthalten.')
            return
        }

        if (normalizedDescription.length > 500) {
            setValidationError(
                'Die Beschreibung darf höchstens 500 Zeichen enthalten.',
            )
            return
        }

        await onSave({
            name: normalizedName,
            description: normalizedDescription,
        })
    }

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-[2px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSaving) {
                    onClose()
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-dialog-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7"
            >
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2
                            id="category-dialog-title"
                            className="text-lg font-bold text-[#172B4D]"
                        >
                            {isEditing ? 'Kategorie bearbeiten' : 'Neue Kategorie'}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {isEditing
                                ? 'Passe Name und Beschreibung der Kategorie an.'
                                : 'Lege einen neuen Themenbereich für Anliegen an.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Dialog schließen"
                        onClick={onClose}
                        disabled={isSaving}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={18} aria-hidden="true"/>
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div>
                        <label
                            htmlFor="category-name"
                            className="text-sm font-bold text-slate-700"
                        >
                            Name
                        </label>
                        <input
                            id="category-name"
                            name="name"
                            type="text"
                            autoFocus
                            maxLength={100}
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Name der Kategorie"
                            disabled={isSaving}
                            className={inputClassName}
                        />
                        <p className="mt-1 text-right text-xs text-slate-400">
                            {name.length} / 100 Zeichen
                        </p>
                    </div>

                    <div className="mt-4">
                        <label
                            htmlFor="category-description"
                            className="text-sm font-bold text-slate-700"
                        >
                            Beschreibung
                        </label>
                        <textarea
                            id="category-description"
                            name="description"
                            rows={4}
                            maxLength={500}
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Kurze Beschreibung der Kategorie"
                            disabled={isSaving}
                            className={`${inputClassName} min-h-28 resize-y leading-6`}
                        />
                        <p className="mt-1 text-right text-xs text-slate-400">
                            {description.length} / 500 Zeichen
                        </p>
                    </div>

                    {errorMessage && (
                        <p
                            role="alert"
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                        >
                            {errorMessage}
                        </p>
                    )}

                    {validationError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                        >
                            {validationError}
                        </p>
                    )}

                    <div
                        className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSaving}
                            className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Abbrechen
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2457A6] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] focus:outline-none focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSaving ? 'Wird gespeichert …' : 'Speichern'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    )
}
