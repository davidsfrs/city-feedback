import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'

export type FeedbackFilterOptions = {
    search: string
    selectedStatus: string
    selectedCategory: string
    getSearchText: (feedback: Feedback) => string
}

export function createCategoryNameMap(
    categories: Category[],
): Map<string, string> {
    return new Map(
        categories.map((category) => [
            category.categoryId,
            category.name,
        ]),
    )
}

export function sortFeedbackNewestFirst(feedbacks: Feedback[]): Feedback[] {
    return [...feedbacks].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
    )
}

export function filterFeedbacks(
    feedbacks: Feedback[],
    {
        search,
        selectedStatus,
        selectedCategory,
        getSearchText,
    }: FeedbackFilterOptions,
): Feedback[] {
    const normalizedSearch = search.trim().toLocaleLowerCase('de-DE')

    return sortFeedbackNewestFirst(feedbacks).filter((feedback) => {
        const searchableText = getSearchText(feedback).toLocaleLowerCase('de-DE')

        const matchesSearch =
            !normalizedSearch || searchableText.includes(normalizedSearch)
        const matchesStatus =
            selectedStatus === 'ALL' || feedback.status === selectedStatus
        const matchesCategory =
            selectedCategory === 'ALL' ||
            feedback.categoryId === selectedCategory

        return matchesSearch && matchesStatus && matchesCategory
    })
}

export function countFeedbacksByStatus(
    feedbacks: Feedback[],
): ReadonlyMap<string, number> {
    return feedbacks.reduce((counts, feedback) => {
        counts.set(feedback.status, (counts.get(feedback.status) ?? 0) + 1)
        return counts
    }, new Map<string, number>())
}

export function getInitials(name: string, fallback = '?'): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)

    if (parts.length === 0) {
        return fallback
    }

    return parts
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
}
