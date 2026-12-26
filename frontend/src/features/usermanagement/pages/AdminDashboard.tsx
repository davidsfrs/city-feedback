import { useEffect, useState } from 'react'
import { useAdminUsersApi, type UserRole } from '../api/useAdminUsersApi'
import type { UserProfile } from '../types/profileTypes'

const roleLabels = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
} satisfies Record<UserRole, string>

const accountStatusLabels: Record<string, string> = {
    ACTIVE: 'Aktiv',
    INACTIVE: 'Inaktiv',
}

export default function AdminDashboard() {
    const { getAllUsers, changeUserRole } = useAdminUsersApi()

    const [users, setUsers] = useState<UserProfile[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [isUpdating, setIsUpdating] = useState(false)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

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

    async function handleRoleChange(userId: string, role: UserRole) {
        setIsUpdating(true)
        setSuccessMessage(null)
        setErrorMessage(null)

        try {
            await changeUserRole(userId, role)
        } catch {
            setErrorMessage('Die Benutzerrolle konnte nicht geändert werden.')
            setIsUpdating(false)
            return
        }

        try {
            const updatedUsers = await getAllUsers()

            if (!updatedUsers) {
                setErrorMessage(
                    'Die Benutzerrolle wurde geändert, aber die Benutzerliste konnte nicht aktualisiert werden.',
                )
                return
            }

            setUsers(updatedUsers)
            setSuccessMessage('Die Benutzerrolle wurde erfolgreich geändert.')
        } catch {
            setErrorMessage(
                'Die Benutzerrolle wurde geändert, aber die Benutzerliste konnte nicht aktualisiert werden.',
            )
        } finally {
            setIsUpdating(false)
        }
    }

    return (
        <div>
            <h1>Nutzerverwaltung</h1>
            {successMessage && (
                <p role="status">
                    {successMessage}
                </p>
            )}

            {errorMessage && (
                <p role="alert">
                    {errorMessage}
                </p>
            )}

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
                                <select
                                    aria-label={`Benutzerrolle von ${user.firstName} ${user.lastName}`}
                                    value={user.role}
                                    disabled={isUpdating}
                                    onChange={(event) =>
                                        handleRoleChange(
                                            user.id,
                                            event.target.value as UserRole,
                                        )
                                    }
                                >
                                    {Object.entries(roleLabels).map(([role, label]) => (
                                        <option key={role} value={role}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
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