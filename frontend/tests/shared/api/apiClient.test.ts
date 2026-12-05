import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../src/shared/api/apiClient'
import {ApiError} from "../../../src/shared/api/apiError.ts";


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

    describe('Authentication', () => {
        it('includes the Bearer token when provided', async () => {
            const token = 'test-jwt-token'

            fetchMock.mockResolvedValue(
                new Response(JSON.stringify([]), { status: 200 }),
            )

            await apiClient.get('/api/admin/users', token)

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/admin/users',
                expect.objectContaining({
                    method: 'GET',
                    headers: expect.objectContaining({
                        Authorization: `Bearer ${token}`,
                    }),
                }),
            )
        })

        it('omits the Authorization header when no token is provided', async () => {
            fetchMock.mockResolvedValue(
                new Response(JSON.stringify([]), { status: 200 }),
            )

            await apiClient.get('/api/admin/users')

            const requestOptions = fetchMock.mock.calls[0][1]

            expect(requestOptions.headers?.Authorization).toBeUndefined()
        })

        it('includes the Bearer token in POST requests', async () => {
            const token = 'test-jwt-token'
            const requestBody = {
                title: 'Broken streetlight',
            }

            fetchMock.mockResolvedValue(
                new Response(JSON.stringify({}), { status: 200 }),
            )

            await apiClient.post('/api/example', requestBody, token)

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/example',
                expect.objectContaining({
                    method: 'POST',
                    headers: expect.objectContaining({
                        Authorization: `Bearer ${token}`,
                    }),
                }),
            )
        })

        it('includes the Bearer token in PATCH requests', async () => {
            fetchMock.mockResolvedValue(
                new Response('{}', { status: 200 }),
            )

            await apiClient.patch('/api/example', undefined, 'test-jwt-token')

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/example',
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer test-jwt-token',
                    }),
                }),
            )
        })

        it('preserves both Authorization and Content-Type headers', async () => {
            fetchMock.mockResolvedValue(
                new Response('{}', { status: 200 }),
            )

            await apiClient.patch('/api/example', {}, 'test-jwt-token')

            expect(fetchMock).toHaveBeenCalledWith(
                'http://localhost:8080/api/example',
                expect.objectContaining({
                    headers: expect.objectContaining({
                        Authorization: 'Bearer test-jwt-token',
                        'Content-Type': 'application/json',
                    }),
                }),
            )
        })
    })

    describe('HTTP errors', () => {
        it('rejects unsuccessful HTTP responses', async () => {
            fetchMock.mockResolvedValue(
                new Response('{}', { status: 400 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toThrow()
        })

        it('throws an ApiError for unsuccessful HTTP responses', async () => {
            fetchMock.mockResolvedValue(
                new Response('{}', { status: 400 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toBeInstanceOf(ApiError)
        })

        it('preserves the backend error message', async () => {
            fetchMock.mockResolvedValue(
                new Response('{"message":"Invalid input"}', { status: 400 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toThrow('Invalid input')
        })

        it('uses a fallback message when the backend provides no error message', async () => {
            fetchMock.mockResolvedValue(
                new Response('{}', { status: 400 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toThrow('HTTP request failed')
        })

        it('throws an ApiError for non-JSON error responses', async () => {
            fetchMock.mockResolvedValue(
                new Response('Internal Server Error', { status: 500 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toBeInstanceOf(ApiError)
        })

        it('handles HTTP errors with an empty response body', async () => {
            fetchMock.mockResolvedValue(
                new Response(null, { status: 401 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toMatchObject({
                status: 401,
                message: 'HTTP request failed',
            })
        })

        it('throws an ApiError when the error response contains JSON null', async () => {
            fetchMock.mockResolvedValue(
                new Response('null', { status: 400 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toBeInstanceOf(ApiError)
        })

        it.each([400, 401, 403, 404, 500])(
            'preserves HTTP status code %i',
            async (status) => {
                fetchMock.mockResolvedValue(
                    new Response('{}', { status }),
                )

                await expect(
                    apiClient.get('/api/example'),
                ).rejects.toMatchObject({ status })
            },
        )
    })

    describe('Network errors', () => {
        it('throws an ApiError when the network request fails', async () => {
            fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toBeInstanceOf(ApiError)
        })

        it('has no HTTP status code when the network request fails', async () => {
            fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toMatchObject({
                status: undefined,
            })
        })

        it('provides a meaningful message when the network request fails', async () => {
            fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toThrow('Network request failed')
        })
    })

    describe('Empty responses', () => {
        it('returns undefined for HTTP 204 responses', async () => {
            fetchMock.mockResolvedValue(
                new Response(null, { status: 204 }),
            )

            await expect(
                apiClient.patch('/api/example'),
            ).resolves.toBeUndefined()
        })


        it('returns undefined for successful responses with an empty body', async () => {
            fetchMock.mockResolvedValue(
                new Response(null, { status: 200 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).resolves.toBeUndefined()
        })

        it('rejects malformed JSON responses', async () => {
            fetchMock.mockResolvedValue(
                new Response('{', { status: 200 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).rejects.toThrow(SyntaxError)
        })

        it('preserves JSON null responses', async () => {
            fetchMock.mockResolvedValue(
                new Response('null', { status: 200 }),
            )

            await expect(
                apiClient.get('/api/example'),
            ).resolves.toBeNull()
        })
    })
})

