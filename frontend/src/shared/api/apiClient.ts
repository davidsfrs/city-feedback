import { getApiBaseUrl } from './apiConfig'

type HttpMethod = 'GET' | 'POST' | 'PATCH'

async function request<T>(
    method: HttpMethod,
    path: string,
    body?: unknown,
): Promise<T> {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
        method,
        ...(body !== undefined && {
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        }),
    })

    return response.json()
}

export const apiClient = {
    get<T>(path: string): Promise<T> {
        return request<T>('GET', path)
    },

    post<T>(path: string, body?: unknown): Promise<T> {
        return request<T>('POST', path, body)
    },

    patch<T>(path: string, body?: unknown): Promise<T> {
        return request<T>('PATCH', path, body)
    },
}