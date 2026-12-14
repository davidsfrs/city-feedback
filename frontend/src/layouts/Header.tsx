import { Menu } from 'lucide-react'
import { useLocation } from 'react-router'

import { useAuth } from '../shared/auth/useAuth'

type HeaderProps = {
    onMenuClick: () => void
}

const pageTitles: Record<string, string> = {
    '/citizen': 'Übersicht',
    '/staff': 'Übersicht',
    '/admin': 'Administration',
    '/profile': 'Mein Profil',
}

const roleLabels: Record<string, string> = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { pathname } = useLocation()
    const { user } = useAuth()

    const pageTitle = pageTitles[pathname] ?? 'CityFeedback'
    const roleLabel = user ? roleLabels[user.role] ?? 'Benutzer' : 'Gast'
    const userInitial = user?.email.charAt(0).toUpperCase() ?? '?'

    return (
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Navigation öffnen"
                    className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
                >
                    <Menu size={22} />
                </button>

                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#172B4D]">
                        {pageTitle}
                    </h1>
                    <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                        Willkommen bei CityFeedback
                    </p>
                </div>
            </div>

            {user && (
                <div className="flex items-center gap-3">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-semibold text-[#172B4D]">
                            {user.email}
                        </p>
                        <p className="text-xs text-slate-500">
                            {roleLabel}
                        </p>
                    </div>

                    <div
                        aria-label={`Benutzer: ${user.email}`}
                        className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-sm font-bold text-[#2457A6]"
                    >
                        {userInitial}
                    </div>
                </div>
            )}
        </header>
    )
}