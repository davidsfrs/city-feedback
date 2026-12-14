import { Navigate, Outlet } from 'react-router'
import { useAuth } from './useAuth'

type ProtectedRouteProps = {
    allowedRoles: readonly string[]
}

const roleDashboardPaths: Record<string, string> = {
    CITIZEN: '/citizen',
    STAFF: '/staff',
    ADMIN: '/admin',
}

export default function ProtectedRoute({
                                           allowedRoles,
                                       }: ProtectedRouteProps) {
    const { user } = useAuth()

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (!allowedRoles.includes(user.role)) {
        const redirectPath = roleDashboardPaths[user.role] ?? '/login'

        return <Navigate to={redirectPath} replace />
    }

    return <Outlet />
}