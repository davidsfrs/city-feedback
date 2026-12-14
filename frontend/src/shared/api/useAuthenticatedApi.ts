import { useAuth } from '../auth/useAuth'
import { apiClient } from './apiClient'

export function useAuthenticatedApi() {
    const { token } = useAuth()

    const get = <T>(path: string) => {
        return apiClient.get<T>(path, token ?? undefined)
    }

    const post = <T>(path: string, body?: unknown) => {
        return apiClient.post<T>(path, body, token ?? undefined)
    }

    const patch = <T>(path: string, body?: unknown) => {
        return apiClient.patch<T>(path, body, token ?? undefined)
    }

    return { get, post, patch }
}