import { Navigate } from 'react-router'
import { useAuth } from './useAuth'

const dashboardPaths: Record<string, string> = {
    CITIZEN: '/citizen',
    STAFF: '/staff',
    ADMIN: '/admin',
}

export default function RootRedirect() {
    const { user } = useAuth()

    if (!user) {
        return <Navigate to="/login" replace />
    }

    const targetPath = dashboardPaths[user.role] ?? '/login'

    return <Navigate to={targetPath} replace />
}
