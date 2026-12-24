import { describe, expect, it } from 'vitest'

import type { Feedback } from '../../src/features/feedbackmanagement/types/feedback'
import {
    countFeedbacksByStatus,
    filterFeedbacks,
} from '../../src/features/feedbackmanagement/utils/feedbackUtils'

function createFeedback(
    id: string,
    title: string,
    status: string,
    categoryId: string,
    createdAt: string,
    description = 'Beschreibung',
    citizenId = 'citizen-1',
): Feedback {
    return {
        id,
        title,
        description,
        createdAt,
        updatedAt: createdAt,
        status,
        citizenId,
        categoryId,
    }
}

const feedbacks = [
    createFeedback(
        'feedback-1',
        'Schlagloch',
        'SUBMITTED',
        'category-1',
        '2026-12-10T10:00:00',
    ),
    createFeedback(
        'feedback-2',
        'Defekte Laterne',
        'UNDER_REVIEW',
        'category-2',
        '2026-12-12T10:00:00',
        'Laterne ist ausgefallen',
        'citizen-2',
    ),
]

describe('feedbackUtils', () => {
    it('filters by search, status and category and sorts newest first', () => {
        const result = filterFeedbacks(feedbacks, {
            search: 'laterne',
            selectedStatus: 'UNDER_REVIEW',
            selectedCategory: 'category-2',
            getSearchText: (feedback) =>
                `${feedback.title} ${feedback.description}`,
        })

        expect(result.map((feedback) => feedback.id)).toEqual(['feedback-2'])
    })

    it('supports different search fields through the search text callback', () => {
        const result = filterFeedbacks(feedbacks, {
            search: 'citizen-2',
            selectedStatus: 'ALL',
            selectedCategory: 'ALL',
            getSearchText: (feedback) =>
                `${feedback.title} ${feedback.citizenId}`,
        })

        expect(result.map((feedback) => feedback.id)).toEqual(['feedback-2'])
    })

    it('counts feedbacks by status', () => {
        const counts = countFeedbacksByStatus([
            ...feedbacks,
            createFeedback(
                'feedback-3',
                'Weiteres Schlagloch',
                'SUBMITTED',
                'category-1',
                '2026-12-13T10:00:00',
            ),
        ])

        expect(counts.get('SUBMITTED')).toBe(2)
        expect(counts.get('UNDER_REVIEW')).toBe(1)
        expect(counts.get('RESOLVED')).toBeUndefined()
    })
})
