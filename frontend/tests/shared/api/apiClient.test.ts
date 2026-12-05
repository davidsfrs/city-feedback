import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../src/shared/api/apiClient'

describe('apiClient', () => {
    const fetchMock = vi.fn()

    beforeEach(() => {
        vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080')
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.resetAllMocks()
        vi.unstubAllGlobals()
        vi.unstubAllEnvs()
    })

    describe('GET', () => {
        it('sends a GET request to the correct endpoint', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify([]), { status: 200 }),
            )

            await apiClient.get('/api/admin/users')

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/admin/users',
                {
                    method: 'GET',
                },
            )
        })

        it('returns the parsed JSON response', async () => {
            const responseBody = {
                message: 'Success',
            }

            fetchMock.mockResolvedValue(
                new Response(JSON.stringify(responseBody), {
                    status: 200,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
            )

            const result = await apiClient.get('/api/example')

            expect(result).toEqual(responseBody)
        })
    })

    describe('POST', () => {
        it('sends a POST request to the correct endpoint', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.post('/api/auth/login')

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/auth/login',
                {
                    method: 'POST',
                },
            )
        })

        it('serializes the request body as JSON', async () => {
            const requestBody = {
                email: 'citizen@example.com',
                password: 'test-password',
            }

            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.post('/api/auth/login', requestBody)

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/auth/login',
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify(requestBody),
                }),
            )
        })

        it('sets the JSON Content-Type header when a body is provided', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.post('/api/auth/login', {
                email: 'citizen@example.com',
            })

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/auth/login',
                expect.objectContaining({
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
            )
        })
    })

    describe('PATCH', () => {
        it('sends a PATCH request to the correct endpoint', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.patch('/api/users/me')

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/users/me',
                {
                    method: 'PATCH',
                },
            )
        })
        it('serializes the request body as JSON', async () => {
            const requestBody = {
                firstName: 'John',
            }

            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.patch('/api/users/me', requestBody)

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/users/me',
                expect.objectContaining({
                    method: 'PATCH',
                    body: JSON.stringify(requestBody),
                }),
            )
        })

        it('sets the JSON Content-Type header when a body is provided', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.patch('/api/users/me', {
                firstName: 'John',
            })

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/users/me',
                expect.objectContaining({
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }),
            )
        })
    })

})

