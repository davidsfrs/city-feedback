import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'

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
