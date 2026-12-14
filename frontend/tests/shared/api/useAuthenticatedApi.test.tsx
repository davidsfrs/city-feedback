import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../../src/shared/auth/AuthProvider'
import { useAuth } from '../../../src/shared/auth/useAuth'
import { apiClient } from '../../../src/shared/api/apiClient'
import { useAuthenticatedApi } from '../../../src/shared/api/useAuthenticatedApi'

describe('useAuthenticatedApi', () => {
    afterEach(() => {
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
})