import { useCallback } from 'react'
import { useAuth } from '../auth/useAuth'
import { apiClient } from './apiClient'
import { ApiError } from './apiError'

export function useAuthenticatedApi() {
    const { token, logout } = useAuth()

    const executeRequest = useCallback(
        async <T,>(request: (token: string) => Promise<T>): Promise<T> => {
            if (!token) {
                throw new ApiError('Authentication required')
            }

            try {
                return await request(token)
            } catch (error) {
                if (error instanceof ApiError && error.status === 401) {
                    logout()
                }

                throw error
            }
        },
        [token, logout],
    )

    const get = useCallback(
        <T,>(path: string) =>
            executeRequest((token) => apiClient.get<T>(path, token)),
        [executeRequest],
    )

    const post = useCallback(
        <T,>(path: string, body?: unknown) =>
            executeRequest((token) => apiClient.post<T>(path, body, token)),
        [executeRequest],
    )

    const patch = useCallback(
        <T,>(path: string, body?: unknown) =>
            executeRequest((token) => apiClient.patch<T>(path, body, token)),
        [executeRequest],
    )

    return { get, post, patch }
}