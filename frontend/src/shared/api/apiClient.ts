import { getApiBaseUrl } from './apiConfig'
import {ApiError} from "./apiError.ts";

type HttpMethod = 'GET' | 'POST' | 'PATCH'

async function request<T>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    token?: string,
): Promise<T | null | undefined> {
    const headers: Record<string, string> = {}

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }
    const url = `${getApiBaseUrl()}${path}`

    const options: RequestInit = {
        method,
        ...(Object.keys(headers).length > 0 && { headers }),
        ...(body !== undefined && {
            body: JSON.stringify(body),
        }),
    }
    const response = await fetch(url, options).catch(() => {
        throw new ApiError('Network request failed')
    })

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))

        throw new ApiError(
            errorBody?.message ?? 'HTTP request failed',
            response.status,
        )
    }

    const responseBody = await response.text()

    if (responseBody === '') {
        return undefined
    }

    return JSON.parse(responseBody)
}

export const apiClient = {
    get<T>(path: string, token?: string): Promise<T | null | undefined> {
        return request<T>('GET', path, undefined, token)
    },

    post<T>(path: string, body?: unknown, token?: string): Promise<T | null | undefined> {
        return request<T>('POST', path, body, token)
    },

    patch<T>(path: string, body?: unknown, token?: string): Promise<T | null | undefined> {
        return request<T>('PATCH', path, body, token)
    },
}