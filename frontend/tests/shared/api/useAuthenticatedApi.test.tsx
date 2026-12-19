import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import { useAuth } from '../../../src/shared/auth/useAuth'
import { apiClient } from '../../../src/shared/api/apiClient'
import { useAuthenticatedApi } from '../../../src/shared/api/useAuthenticatedApi'
import { ApiError } from '../../../src/shared/api/apiError'

describe('useAuthenticatedApi', () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    afterEach(() => {
        sessionStorage.clear()
        vi.restoreAllMocks()
    })

    it('passes the current token to authenticated GET requests', async () => {
        const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValue(null)

        const { result } = renderHook(
            () => ({
                auth: useAuth(),
                api: useAuthenticatedApi(),
            }),
            { wrapper: AuthProvider },
        )

        act(() => {
            result.current.auth.login({
                token: 'jwt-test-token',
                tokenType: 'Bearer',
                userId: 'citizen-123',
                email: 'anna.weber@example.de',
                role: 'CITIZEN',
            })
        })

        await result.current.api.get('/api/users/me')

        expect(getSpy).toHaveBeenCalledWith(
            '/api/users/me',
            'jwt-test-token',
        )
    })

    it.each(['post', 'patch'] as const)(
        'passes the current token to authenticated %s requests',
        async (method) => {
            const spy = vi.spyOn(apiClient, method).mockResolvedValue(null)

            const { result } = renderHook(
                () => ({
                    auth: useAuth(),
                    api: useAuthenticatedApi(),
                }),
                { wrapper: AuthProvider },
            )

            act(() => {
                result.current.auth.login({
                    token: 'jwt-test-token',
                    tokenType: 'Bearer',
                    userId: 'citizen-123',
                    email: 'anna.weber@example.de',
                    role: 'CITIZEN',
                })
            })

            const requestBody = { firstName: 'Anna' }

            await result.current.api[method]('/api/example', requestBody)

            expect(spy).toHaveBeenCalledWith(
                '/api/example',
                requestBody,
                'jwt-test-token',
            )
        },
    )

    it.each(['get', 'post', 'patch'] as const)(
        'rejects %s requests without an active session',
        async (method) => {
            const spy = vi.spyOn(apiClient, method).mockResolvedValue(null)

            const { result } = renderHook(
                () => useAuthenticatedApi(),
                { wrapper: AuthProvider },
            )

            await expect(
                result.current[method]('/api/example'),
            ).rejects.toBeInstanceOf(ApiError)

            expect(spy).not.toHaveBeenCalled()
        },
    )

    it('clears the authentication state when the API returns 401', async () => {
        const error = new ApiError('Unauthorized', 401)

        vi.spyOn(apiClient, 'get').mockRejectedValue(error)

        const { result } = renderHook(
            () => ({
                auth: useAuth(),
                api: useAuthenticatedApi(),
            }),
            { wrapper: AuthProvider },
        )

        act(() => {
            result.current.auth.login({
                token: 'expired-token',
                tokenType: 'Bearer',
                userId: 'citizen-123',
                email: 'anna.weber@example.de',
                role: 'CITIZEN',
            })
        })

        await act(async () => {
            await expect(
                result.current.api.get('/api/users/me'),
            ).rejects.toBe(error)
        })

        expect(result.current.auth.token).toBeNull()
        expect(result.current.auth.user).toBeNull()
        expect(sessionStorage.getItem('cityfeedback.auth')).toBeNull()
    })

    it.each([403, 500])(
        'preserves the authentication state when the API returns %i',
        async (status) => {
            const error = new ApiError('Request failed', status)

            vi.spyOn(apiClient, 'get').mockRejectedValue(error)

            const { result } = renderHook(
                () => ({
                    auth: useAuth(),
                    api: useAuthenticatedApi(),
                }),
                { wrapper: AuthProvider },
            )

            act(() => {
                result.current.auth.login({
                    token: 'valid-token',
                    tokenType: 'Bearer',
                    userId: 'citizen-123',
                    email: 'anna.weber@example.de',
                    role: 'CITIZEN',
                })
            })

            await act(async () => {
                await expect(
                    result.current.api.get('/api/users/me'),
                ).rejects.toBe(error)
            })

            expect(result.current.auth.token).toBe('valid-token')
            expect(result.current.auth.user?.email).toBe('anna.weber@example.de')
        },
    )
})