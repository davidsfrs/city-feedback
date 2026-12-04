import { afterEach, describe, expect, it, vi } from 'vitest'

describe('API mocking', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('supports mocking fetch requests', async () => {
        const mockResponse = {
            message: 'Success',
        }

        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify(mockResponse), {
                status: 200,
            }),
        )

        vi.stubGlobal('fetch', fetchMock)

        const response = await fetch('/api/example')
        const data = await response.json()

        expect(fetchMock).toHaveBeenCalledWith('/api/example')
        expect(response.status).toBe(200)
        expect(data).toEqual(mockResponse)
    })
})