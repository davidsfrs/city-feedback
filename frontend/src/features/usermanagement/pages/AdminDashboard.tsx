import { useEffect, useState } from 'react'
import { useAdminUsersApi, type UserRole } from '../api/useAdminUsersApi'
import type { UserProfile } from '../types/profileTypes'
import {
    CheckCircle2,
    AlertCircle,
} from 'lucide-react'
import AdminStatistics from "../components/AdminStatistics.tsx";
import AdminUserTable from "../components/AdminUserTable.tsx";
import { useAuth } from '../../../shared/auth/useAuth'
import { ApiError } from '../../../shared/api/apiError'


export default function AdminDashboard() {
    const { user: currentUser } = useAuth()
    const { getAllUsers, changeUserRole, activateUser, deactivateUser, } = useAdminUsersApi()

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

    async function updateUser(
        action: () => Promise<unknown>,
        messages: {
            success: string
            error: string
            refreshError: string
        },
    ) {
        setIsUpdating(true)
        setSuccessMessage(null)
        setErrorMessage(null)

        try {
            await action()
        } catch (error) {
            if (
                error instanceof ApiError &&
                error.status === 409 &&
                error.message === 'At least one active administrator must remain'
            ) {
                setErrorMessage(
                    'Mindestens ein aktiver Administrator muss erhalten bleiben.',
                )
            } else {
                setErrorMessage(messages.error)
            }

            setIsUpdating(false)
            return
        }

        try {
            const updatedUsers = await getAllUsers()

            if (!updatedUsers) {
                setErrorMessage(messages.refreshError)
                return
            }

            setUsers(updatedUsers)
            setSuccessMessage(messages.success)
        } catch {
            setErrorMessage(messages.refreshError)
        } finally {
            setIsUpdating(false)
        }
    }

    async function handleRoleChange(userId: string, role: UserRole) {
        return updateUser(
            () => changeUserRole(userId, role),
            {
                success: 'Die Benutzerrolle wurde erfolgreich geändert.',
                error: 'Die Benutzerrolle konnte nicht geändert werden.',
                refreshError:
                    'Die Benutzerrolle wurde geändert, aber die Benutzerliste konnte nicht aktualisiert werden.',
            },
        )
    }

    function handleAccountStatusChange(user: UserProfile) {
        if (user.accountStatus === 'ACTIVE') {
            return updateUser(
                () => deactivateUser(user.id),
                {
                    success: 'Das Benutzerkonto wurde erfolgreich deaktiviert.',
                    error: 'Das Benutzerkonto konnte nicht deaktiviert werden.',
                    refreshError:
                        'Das Benutzerkonto wurde deaktiviert, aber die Benutzerliste konnte nicht aktualisiert werden.',
                },
            )
        }

        if (user.accountStatus === 'INACTIVE') {
            return updateUser(
                () => activateUser(user.id),
                {
                    success: 'Das Benutzerkonto wurde erfolgreich aktiviert.',
                    error: 'Das Benutzerkonto konnte nicht aktiviert werden.',
                    refreshError:
                        'Das Benutzerkonto wurde aktiviert, aber die Benutzerliste konnte nicht aktualisiert werden.',
                },
            )
        }
    }


    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-[#172B4D]">
                    Administrationsübersicht
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Nutzer, Rollen und Konten zentral verwalten
                </p>
            </div>

            {isLoading && (
                <p
                    role="status"
                    className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
                >
                    Benutzer werden geladen.
                </p>
            )}

            {loadError && (
                <p
                    role="alert"
                    className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    <AlertCircle size={18} aria-hidden="true" />
                    Die Benutzer konnten nicht geladen werden.
                </p>
            )}

            {!isLoading && !loadError && (
                <>
                    <AdminStatistics users={users} />

                    <div className="mt-8">
                        <div className="mb-5">
                            <h2 className="text-xl font-bold text-[#172B4D]">
                                Nutzerverwaltung
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Konten, Rollen und Zugänge verwalten
                            </p>
                        </div>

                        {successMessage && (
                            <p
                                role="status"
                                className="mb-4 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                            >
                                <CheckCircle2
                                    size={18}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />

                                {successMessage}
                            </p>
                        )}

                        {errorMessage && (
                            <p
                                role="alert"
                                className="mb-4 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <AlertCircle
                                    size={18}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />

                                {errorMessage}
                            </p>
                        )}

                        <AdminUserTable
                            users={users}
                            currentUserId={currentUser?.userId}
                            isUpdating={isUpdating}
                            onRoleChange={handleRoleChange}
                            onAccountStatusChange={handleAccountStatusChange}
                        />
                    </div>
                </>
            )}
        </div>
    )
}