import { afterEach, describe, expect, it, vi } from 'vitest'
import {getApiBaseUrl} from "../../../src/shared/api/apiConfig.ts";

describe('API configuration', () => {
    afterEach(() => {
        vi.unstubAllEnvs()
    })

    it('returns the configured backend base URL', () => {
        vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080')

        expect(getApiBaseUrl()).toBe('http://localhost:8080')
    })
})

it('throws an error when the backend base URL is missing', () => {
    vi.stubEnv('VITE_API_BASE_URL', undefined)

    expect(() => getApiBaseUrl()).toThrow(
        'VITE_API_BASE_URL is not configured',
    )
})

it('throws an error when the backend base URL is empty', () => {
    vi.stubEnv('VITE_API_BASE_URL', '')

    expect(() => getApiBaseUrl()).toThrow(
        'VITE_API_BASE_URL is not configured',
    )
})

it('removes a trailing slash from the backend base URL', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080/')

    expect(getApiBaseUrl()).toBe('http://localhost:8080')
})

it('removes multiple trailing slashes from the backend base URL', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080///')

    expect(getApiBaseUrl()).toBe('http://localhost:8080')
})
