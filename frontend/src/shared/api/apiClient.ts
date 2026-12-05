import { getApiBaseUrl } from './apiConfig'

export const apiClient = {
    async get(path: string) {
        const response = await fetch(`${getApiBaseUrl()}${path}`, {
            method: 'GET',
        })
        return response.json()
    },

    async post<T>(path: string, body?: unknown): Promise<T> {
        const response = await fetch(`${getApiBaseUrl()}${path}`, {
            method: 'POST',
            ...(body !== undefined && {
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            }),
        })

        return response.json()
    },

    async patch<T>(path: string, body?: unknown): Promise<T> {
        const response = await fetch(`${getApiBaseUrl()}${path}`, {
            method: 'PATCH',
            ...(body !== undefined && {
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            }),
        })

        return response.json()
    },

}