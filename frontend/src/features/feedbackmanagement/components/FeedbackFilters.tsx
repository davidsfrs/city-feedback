import {Search} from 'lucide-react'

import type {Category} from '../types/category'
import {feedbackStatusOptions} from '../utils/feedbackStatus'

type FeedbackFiltersProps = {
    search: string
    selectedStatus: string
    selectedCategory: string
    categories: Category[]
    searchPlaceholder: string
    onSearchChange: (value: string) => void
    onStatusChange: (value: string) => void
    onCategoryChange: (value: string) => void
}

export default function FeedbackFilters({
                                            search,
                                            selectedStatus,
                                            selectedCategory,
                                            categories,
                                            searchPlaceholder,
                                            onSearchChange,
                                            onStatusChange,
                                            onCategoryChange,
                                        }: FeedbackFiltersProps) {
    return (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row">
            <div className="relative flex-1">
                <Search
                    size={17}
                    className="absolute left-3 top-3 text-slate-400"
                />

                <input
                    type="search"
                    aria-label="Anliegen suchen"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    className="input pl-10"
                    placeholder={searchPlaceholder}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:flex">
                <select
                    aria-label="Status filtern"
                    value={selectedStatus}
                    onChange={(event) => onStatusChange(event.target.value)}
                    className="input min-w-40"
                >
                    <option value="ALL">Alle Status</option>

                    {feedbackStatusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Kategorie filtern"
                    value={selectedCategory}
                    onChange={(event) => onCategoryChange(event.target.value)}
                    className="input min-w-44"
                >
                    <option value="ALL">Alle Kategorien</option>

                    {categories
                        .filter((category) => category.active)
                        .map((category) => (
                            <option
                                key={category.categoryId}
                                value={category.categoryId}
                            >
                                {category.name}
                            </option>
                        ))}
                </select>
            </div>
        </div>
    )
}
