import { useCallback } from 'react'
import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import type { UserProfile } from '../types/profileTypes'

export function useAdminUsersApi() {
    const { get } = useAuthenticatedApi()

    const getAllUsers = useCallback(
        () => get<UserProfile[]>('/api/admin/users'),
        [get],
    )

    return { getAllUsers }
}