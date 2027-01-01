import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import type { Category } from '../types/category'
import type { Feedback } from '../types/feedback'

type FeedbackDetailData<T extends Feedback> = {
    feedback: T | null
    setFeedback: Dispatch<SetStateAction<T | null>>
    categoryName: string
    isLoading: boolean
    error: string | null
}

export function useFeedbackDetailData<T extends Feedback>(
    feedbackEndpoint: string | null,
    errorMessage: string,
): FeedbackDetailData<T> {
    const { get } = useAuthenticatedApi()

    const [feedback, setFeedback] = useState<T | null>(null)
    const [categoryName, setCategoryName] = useState('Kategorie nicht verfügbar')
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isMounted = true

        async function loadFeedback() {
            setFeedback(null)
            setCategoryName('Kategorie nicht verfügbar')
            setIsLoading(true)
            setError(null)

            if (!feedbackEndpoint) {
                setError('Ungültige Anliegen-ID.')
                setIsLoading(false)
                return
            }

            try {
                const [data, categories] = await Promise.all([
                    get<T>(feedbackEndpoint),
                    get<Category[]>('/api/categories').catch(() => []),
                ])

                if (!data) {
                    throw new Error('Feedback not found')
                }

                if (isMounted) {
                    setFeedback(data)

                    const category = categories?.find((item) => item.categoryId === data.categoryId)

                    setCategoryName(category?.name ?? 'Kategorie nicht verfügbar')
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

        void loadFeedback()

        return () => {
            isMounted = false
        }
    }, [feedbackEndpoint, errorMessage, get])

    return {
        feedback,
        setFeedback,
        categoryName,
        isLoading,
        error,
    }
}
