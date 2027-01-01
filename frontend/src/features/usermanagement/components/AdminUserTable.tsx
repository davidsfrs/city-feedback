import { UserCheck, Users, UserX } from 'lucide-react'
import type { UserRole } from '../api/useAdminUsersApi'
import type { UserProfile } from '../types/profileTypes'

type AdminUserTableProps = {
    users: UserProfile[]
    currentUserId: string | undefined
    isUpdating: boolean
    onRoleChange: (userId: string, role: UserRole) => void
    onAccountStatusChange: (user: UserProfile) => void
}

const roleLabels = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
} satisfies Record<UserRole, string>

const accountStatusLabels: Record<string, string> = {
    ACTIVE: 'Aktiv',
    INACTIVE: 'Inaktiv',
}

export default function AdminUserTable({
    users,
    currentUserId,
    isUpdating,
    onRoleChange,
    onAccountStatusChange,
}: AdminUserTableProps) {
    const activeAdminCount = users.filter(
        (user) => user.role === 'ADMIN' && user.accountStatus === 'ACTIVE',
    ).length

    if (users.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                <Users size={36} className="mx-auto mb-3 text-slate-400" aria-hidden="true" />

                <p className="text-sm text-slate-500">Keine Benutzer vorhanden.</p>
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table
                    aria-label="Registrierte Benutzer"
                    className="w-full min-w-[850px] text-left text-sm"
                >
                    <thead className="border-b border-slate-200 bg-slate-50">
                        <tr>
                            <th scope="col" className="px-5 py-4 font-semibold text-slate-600">
                                Name
                            </th>

                            <th scope="col" className="px-5 py-4 font-semibold text-slate-600">
                                E-Mail-Adresse
                            </th>

                            <th scope="col" className="px-5 py-4 font-semibold text-slate-600">
                                Benutzerrolle
                            </th>

                            <th scope="col" className="px-5 py-4 font-semibold text-slate-600">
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
                            const isActive = user.accountStatus === 'ACTIVE'
                            const isInactive = user.accountStatus === 'INACTIVE'
                            const isOwnAccount = user.id === currentUserId
                            const isLastActiveAdmin =
                                isActive && user.role === 'ADMIN' && activeAdminCount === 1

                            const initials = [
                                user.firstName.trim().charAt(0),
                                user.lastName.trim().charAt(0),
                            ]
                                .join('')
                                .toUpperCase()

                            return (
                                <tr key={user.id} className="transition-colors hover:bg-slate-50">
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

                                    <td className="px-5 py-4 text-slate-600">{user.email}</td>

                                    <td className="px-5 py-4">
                                        <select
                                            aria-label={`Benutzerrolle von ${user.firstName} ${user.lastName}`}
                                            value={user.role}
                                            disabled={
                                                isUpdating || isOwnAccount || isLastActiveAdmin
                                            }
                                            aria-describedby={
                                                [
                                                    isOwnAccount
                                                        ? `self-role-change-${user.id}`
                                                        : null,
                                                    isLastActiveAdmin
                                                        ? `last-active-admin-${user.id}`
                                                        : null,
                                                ]
                                                    .filter(
                                                        (descriptionId): descriptionId is string =>
                                                            descriptionId !== null,
                                                    )
                                                    .join(' ') || undefined
                                            }
                                            onChange={(event) =>
                                                onRoleChange(
                                                    user.id,
                                                    event.target.value as UserRole,
                                                )
                                            }
                                            className="h-10 w-full min-w-36 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#172B4D] outline-none transition focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {Object.entries(roleLabels).map(([role, label]) => (
                                                <option key={role} value={role}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>

                                        {isOwnAccount && (
                                            <p
                                                id={`self-role-change-${user.id}`}
                                                className="mt-1 max-w-48 text-xs text-slate-500"
                                            >
                                                Die eigene Benutzerrolle kann nicht geändert werden.
                                            </p>
                                        )}

                                        {isLastActiveAdmin && (
                                            <p
                                                id={`last-active-admin-${user.id}`}
                                                className="mt-1 max-w-48 text-xs text-slate-500"
                                            >
                                                Mindestens ein aktiver Administrator muss erhalten
                                                bleiben.
                                            </p>
                                        )}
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
                                                    isActive ? 'bg-green-500' : 'bg-slate-400'
                                                }`}
                                            />

                                            {accountStatusLabels[user.accountStatus] ??
                                                user.accountStatus}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-right">
                                        {(isActive || isInactive) && (
                                            <button
                                                type="button"
                                                disabled={
                                                    isUpdating ||
                                                    (isActive && isOwnAccount) ||
                                                    isLastActiveAdmin
                                                }
                                                aria-describedby={
                                                    isActive && isOwnAccount
                                                        ? `self-deactivation-${user.id}`
                                                        : isLastActiveAdmin
                                                          ? `last-active-admin-${user.id}`
                                                          : undefined
                                                }
                                                onClick={() => onAccountStatusChange(user)}
                                                className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                                    isActive
                                                        ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                                        : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                                                }`}
                                            >
                                                {isActive ? (
                                                    <UserX size={16} aria-hidden="true" />
                                                ) : (
                                                    <UserCheck size={16} aria-hidden="true" />
                                                )}

                                                {isActive ? 'Deaktivieren' : 'Aktivieren'}
                                            </button>
                                        )}
                                        {isActive && isOwnAccount && (
                                            <p
                                                id={`self-deactivation-${user.id}`}
                                                className="mt-1 text-xs text-slate-500"
                                            >
                                                Das eigene Benutzerkonto kann nicht deaktiviert
                                                werden.
                                            </p>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
