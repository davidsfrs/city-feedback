import { useEffect, useState } from 'react'
import { useAdminUsersApi, type UserRole } from '../api/useAdminUsersApi'
import type { UserProfile } from '../types/profileTypes'
import {
    Users,
    CircleUserRound,
    UserCog,
    UserCheck,
    UserX,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react'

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
        } catch {
            setErrorMessage(messages.error)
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

    const citizenCount = users.filter(
        (user) => user.role === 'CITIZEN',
    ).length

    const staffCount = users.filter(
        (user) => user.role === 'STAFF',
    ).length

    const statistics = [
        {
            label: 'Nutzer gesamt',
            value: users.length,
            icon: Users,
            iconClassName: 'bg-blue-50 text-[#2457A6]',
        },
        {
            label: 'Bürger:innen',
            value: citizenCount,
            icon: CircleUserRound,
            iconClassName: 'bg-teal-50 text-teal-700',
        },
        {
            label: 'Mitarbeitende',
            value: staffCount,
            icon: UserCog,
            iconClassName: 'bg-purple-50 text-purple-600',
        },
    ]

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
                    <section
                        aria-label="Benutzerstatistiken"
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {statistics.map((statistic) => {
                            const Icon = statistic.icon

                            return (
                                <div
                                    key={statistic.label}
                                    role="group"
                                    aria-label={statistic.label}
                                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">
                                                {statistic.label}
                                            </p>

                                            <p className="mt-2 text-3xl font-bold text-[#172B4D]">
                                                {statistic.value.toLocaleString('de-DE')}
                                            </p>
                                        </div>

                                        <div
                                            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${statistic.iconClassName}`}
                                        >
                                            <Icon size={22} aria-hidden="true" />
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </section>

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

                        {users.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                                <Users
                                    size={36}
                                    className="mx-auto mb-3 text-slate-400"
                                    aria-hidden="true"
                                />

                                <p className="text-sm text-slate-500">
                                    Keine Benutzer vorhanden.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="overflow-x-auto">
                                    <table
                                        aria-label="Registrierte Benutzer"
                                        className="w-full min-w-[850px] text-left text-sm"
                                    >
                                        <thead className="border-b border-slate-200 bg-slate-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-5 py-4 font-semibold text-slate-600"
                                            >
                                                Name
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-5 py-4 font-semibold text-slate-600"
                                            >
                                                E-Mail-Adresse
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-5 py-4 font-semibold text-slate-600"
                                            >
                                                Benutzerrolle
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-5 py-4 font-semibold text-slate-600"
                                            >
                                                Kontostatus
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-5 py-4 text-right font-semibold text-slate-600"
                                            >
                                                Aktionen
                                            </th>
                                        </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-100">
                                        {users.map((user) => {
                                            const isActive =
                                                user.accountStatus === 'ACTIVE'

                                            const isInactive =
                                                user.accountStatus === 'INACTIVE'

                                            const initials = [
                                                user.firstName.trim().charAt(0),
                                                user.lastName.trim().charAt(0),
                                            ].join('').toUpperCase()

                                            return (
                                                <tr
                                                    key={user.id}
                                                    className="transition-colors hover:bg-slate-50"
                                                >
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div
                                                                aria-hidden="true"
                                                                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-[#2457A6]"
                                                            >
                                                                {initials}
                                                            </div>

                                                            <span className="font-semibold text-[#172B4D]">
                                                                {user.firstName} {user.lastName}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4 text-slate-600">
                                                        {user.email}
                                                    </td>

                                                    <td className="px-5 py-4">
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
                                                            className="h-10 w-full min-w-36 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#172B4D] outline-none transition focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {Object.entries(roleLabels).map(
                                                                ([role, label]) => (
                                                                    <option
                                                                        key={role}
                                                                        value={role}
                                                                    >
                                                                        {label}
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                                                                isActive
                                                                    ? 'bg-green-50 text-green-700'
                                                                    : 'bg-slate-100 text-slate-600'
                                                            }`}
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    isActive
                                                                        ? 'bg-green-500'
                                                                        : 'bg-slate-400'
                                                                }`}
                                                            />

                                                            {accountStatusLabels[user.accountStatus]
                                                                ?? user.accountStatus}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4 text-right">
                                                        {(isActive || isInactive) && (
                                                            <button
                                                                type="button"
                                                                disabled={isUpdating}
                                                                onClick={() =>
                                                                    handleAccountStatusChange(user)
                                                                }
                                                                className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                    isActive
                                                                        ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                                                        : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                                                                }`}
                                                            >
                                                                {isActive ? (
                                                                    <UserX
                                                                        size={16}
                                                                        aria-hidden="true"
                                                                    />
                                                                ) : (
                                                                    <UserCheck
                                                                        size={16}
                                                                        aria-hidden="true"
                                                                    />
                                                                )}

                                                                {isActive
                                                                    ? 'Deaktivieren'
                                                                    : 'Aktivieren'}
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}