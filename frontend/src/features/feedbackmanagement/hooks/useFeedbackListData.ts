import { useEffect, useState } from 'react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'

type FeedbackListData = {
    feedbacks: Feedback[]
    categories: Category[]
    isLoading: boolean
    error: string | null
}

export function useFeedbackListData(
    feedbackEndpoint: string,
    errorMessage: string,
): FeedbackListData {
    const { get } = useAuthenticatedApi()

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadFeedbacks() {
            setIsLoading(true)
            setError(null)

            try {
                const [feedbackData, categoryData] = await Promise.all([
                    get<Feedback[]>(feedbackEndpoint),
                    get<Category[]>('/api/categories').catch(() => []),
                ])

                if (isMounted) {
                    setFeedbacks(feedbackData ?? [])
                    setCategories(categoryData ?? [])
                }
            } catch {
                if (isMounted) {
                    setError(errorMessage)
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadFeedbacks()

        return () => {
            isMounted = false
        }
    }, [get, feedbackEndpoint, errorMessage])

    return {
        feedbacks,
        categories,
        isLoading,
        error,
    }
}
