import { useCallback } from 'react'
import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import type { UserProfile } from '../types/profileTypes'

export type UserRole = 'CITIZEN' | 'STAFF' | 'ADMIN'

export function useAdminUsersApi() {
    const { get, patch } = useAuthenticatedApi()

    const getAllUsers = useCallback(
        () => get<UserProfile[]>('/api/admin/users'),
        [get],
    )

    const changeUserRole = useCallback(
        (userId: string, role: UserRole) =>
            patch<void>(`/api/admin/users/${userId}/role`, { role }),
        [patch],
    )

    return { getAllUsers, changeUserRole }
}