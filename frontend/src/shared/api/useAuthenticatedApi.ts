import { useAuth } from '../auth/useAuth'
import { apiClient } from './apiClient'
import { ApiError } from './apiError'

export function useAuthenticatedApi() {
    const { token, logout } = useAuth()

    const executeRequest = async <T>(
        request: (token: string) => Promise<T>,
    ) => {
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
    }

    const get = <T>(path: string) => {
        return executeRequest((token) => apiClient.get<T>(path, token))
    }

    const post = <T>(path: string, body?: unknown) => {
        return executeRequest((token) => apiClient.post<T>(path, body, token))
    }

    const patch = <T>(path: string, body?: unknown) => {
        return executeRequest((token) => apiClient.patch<T>(path, body, token))
    }

    return { get, post, patch }
}