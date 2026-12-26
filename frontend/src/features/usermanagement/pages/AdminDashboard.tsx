import { useEffect, useState } from 'react'
import { useAdminUsersApi } from '../api/useAdminUsersApi'
import type { UserProfile } from '../types/profileTypes'

const roleLabels: Record<string, string> = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
}

const accountStatusLabels: Record<string, string> = {
    ACTIVE: 'Aktiv',
    INACTIVE: 'Inaktiv',
}

export default function AdminDashboard() {
    const { getAllUsers } = useAdminUsersApi()

    const [users, setUsers] = useState<UserProfile[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)

    useEffect(() => {
        let ignore = false

        async function loadUsers() {
            try {
                const response = await getAllUsers()

                if (ignore) {
                    return
                }

                if (!response) {
                    setLoadError(true)
                    return
                }

                setUsers(response)
                setLoadError(false)
            } catch {
                if (!ignore) {
                    setLoadError(true)
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false)
                }
            }
        }

        void loadUsers()

        return () => {
            ignore = true
        }
    }, [getAllUsers])

    return (
        <div>
            <h1>Nutzerverwaltung</h1>

            {isLoading && (
                <p role="status">
                    Benutzer werden geladen.
                </p>
            )}

            {loadError && (
                <p role="alert">
                    Die Benutzer konnten nicht geladen werden.
                </p>
            )}

            {!isLoading && !loadError && users.length === 0 && (
                <p>Keine Benutzer vorhanden.</p>
            )}

            {!isLoading && !loadError && users.length > 0 && (
                <table aria-label="Registrierte Benutzer">
                    <thead>
                    <tr>
                        <th scope="col">Name</th>
                        <th scope="col">E-Mail-Adresse</th>
                        <th scope="col">Benutzerrolle</th>
                        <th scope="col">Kontostatus</th>
                    </tr>
                    </thead>

                    <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td>
                                {user.firstName} {user.lastName}
                            </td>

                            <td>{user.email}</td>

                            <td>
                                {roleLabels[user.role] ?? user.role}
                            </td>

                            <td>
                                {accountStatusLabels[user.accountStatus]
                                    ?? user.accountStatus}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}