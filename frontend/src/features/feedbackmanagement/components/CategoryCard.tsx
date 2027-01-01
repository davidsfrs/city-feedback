import {Lightbulb, Pencil, Power} from 'lucide-react'
import type {Category} from '../types/category'

type CategoryCardProps = {
    category: Category
    isUpdating: boolean
    onEdit: (category: Category) => void
    onToggleActive: (category: Category) => void
}

export default function CategoryCard({
                                         category,
                                         isUpdating,
                                         onEdit,
                                         onToggleActive,
                                     }: CategoryCardProps) {
    return (
        <article
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-[#2457A6]">
                        <Lightbulb size={19} aria-hidden="true"/>
                    </div>

                    <div className="min-w-0">
                        <h2 className="break-words text-sm font-bold text-[#172B4D]">
                            {category.name}
                        </h2>
                        <p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-500">
                            {category.description}
                        </p>
                    </div>
                </div>

                <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        category.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                    }`}
                >
                    {category.active ? 'Aktiv' : 'Inaktiv'}
                </span>
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                    type="button"
                    onClick={() => onEdit(category)}
                    disabled={isUpdating}
                    className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#2457A6] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Pencil size={14} aria-hidden="true"/>
                    Bearbeiten
                </button>

                <button
                    type="button"
                    onClick={() => onToggleActive(category)}
                    disabled={isUpdating}
                    className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#2457A6] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Power size={14} aria-hidden="true"/>
                    {isUpdating
                        ? 'Wird gespeichert …'
                        : category.active
                            ? 'Deaktivieren'
                            : 'Aktivieren'}
                </button>
            </div>
        </article>
    )
}
