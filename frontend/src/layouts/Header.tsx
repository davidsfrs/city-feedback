import {useEffect, useState} from 'react'
import {Bell, ChevronDown, CircleUserRound, LogOut, Menu,} from 'lucide-react'
import {Link, useLocation} from 'react-router'

import {useAuth} from '../shared/auth/useAuth'
import {useAuthenticatedApi} from '../shared/api/useAuthenticatedApi'

type HeaderProps = {
    onMenuClick: () => void
}

type UserProfile = {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    accountStatus: string
}

const roleLabels: Record<string, string> = {
    CITIZEN: 'Bürgerin',
    STAFF: 'Sachbearbeiter',
    ADMIN: 'Administration',
}

function getPageTitle(pathname: string, search: string): string {
    if (pathname === '/citizen') {
        return search === '?view=all' ? 'Meine Anliegen' : 'Übersicht'
    }

    if (pathname === '/citizen/feedback') {
        return 'Meine Anliegen'
    }

    if (pathname === '/citizen/feedback/new') {
        return 'Anliegen melden'
    }

    if (pathname.startsWith('/citizen/feedback/')) {
        return 'Anliegendetails'
    }

    if (pathname === '/staff/feedback') {
        return 'Feedback verwalten'
    }

    if (pathname.startsWith('/staff/feedback/')) {
        return 'Anliegendetails'
    }

    if (pathname === '/staff') {
        return 'Übersicht'
    }

    if (pathname === '/admin') {
        return 'Übersicht'
    }

    if (pathname === '/profile') {
        return 'Mein Profil'
    }

    return 'CityFeedback'
}

export default function Header({onMenuClick}: HeaderProps) {
    const {pathname, search} = useLocation()
    const {user, logout} = useAuth()
    const {get} = useAuthenticatedApi()
    const userId = user?.userId

    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const [isNotificationOpen, setIsNotificationOpen] = useState(false)

    useEffect(() => {
        let isMounted = true

        async function loadProfile() {
            if (!userId) {
                setProfile(null)
                return
            }

            try {
                const userProfile = await get<UserProfile>('/api/users/me')

                const hasValidProfile =
                    typeof userProfile?.firstName === 'string' &&
                    typeof userProfile?.lastName === 'string'

                if (isMounted) {
                    setProfile(hasValidProfile ? userProfile : null)
                }
            } catch {
                if (isMounted) {
                    setProfile(null)
                }
            }
        }

        void loadProfile()

        return () => {
            isMounted = false
        }
    }, [get, userId])

    const pageTitle = getPageTitle(pathname, search)

    const displayName = profile
        ? `${profile.firstName} ${profile.lastName}`
        : user?.email ?? 'Benutzer'

    const roleLabel = user
        ? roleLabels[user.role] ?? 'Benutzer'
        : 'Gast'

    const userInitials = profile
        ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
        : user?.email.charAt(0).toUpperCase() ?? '?'

    function toggleProfile() {
        setIsProfileOpen((current) => !current)
        setIsNotificationOpen(false)
    }

    function toggleNotifications() {
        setIsNotificationOpen((current) => !current)
        setIsProfileOpen(false)
    }

    function handleLogout() {
        setIsProfileOpen(false)
        logout()
    }

    return (
        <header
            className="sticky top-0 z-20 flex h-[77px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Navigation öffnen"
                    className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
                >
                    <Menu size={20}/>
                </button>

                <div>
                    <h1 className="text-sm font-bold text-[#172B4D]">
                        {pageTitle}
                    </h1>

                    <p className="hidden text-xs text-slate-400 sm:block">
                        CityFeedback
                    </p>
                </div>
            </div>

            {user && (
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={toggleNotifications}
                            aria-label="Benachrichtigungen öffnen"
                            aria-expanded={isNotificationOpen}
                            className="relative grid h-10 w-10 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100"
                        >
                            <Bell size={19}/>

                            <span
                                aria-hidden="true"
                                className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500"
                            />
                        </button>

                        {isNotificationOpen && (
                            <div
                                role="region"
                                aria-label="Benachrichtigungen"
                                className="absolute right-0 top-12 z-30 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                            >
                                <h2 className="text-sm font-bold text-[#172B4D]">
                                    Benachrichtigungen
                                </h2>

                                <p className="mt-2 text-xs leading-5 text-slate-500">
                                    Die Benachrichtigungsfunktion ist derzeit
                                    noch nicht verfügbar.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="hidden h-7 w-px bg-slate-200 sm:block"/>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={toggleProfile}
                            aria-label={`Profilmenü für ${displayName} öffnen`}
                            aria-expanded={isProfileOpen}
                            className="flex items-center gap-3 rounded-lg p-1.5 text-left transition hover:bg-slate-50"
                        >
                            <div
                                className="grid h-9 w-9 place-items-center rounded-full bg-[#E8F0FC] text-xs font-bold text-[#2457A6]">
                                {userInitials}
                            </div>

                            <div className="hidden max-w-40 sm:block">
                                <p className="truncate text-xs font-bold text-slate-700">
                                    {displayName}
                                </p>

                                <p className="text-[10px] text-slate-400">
                                    {roleLabel}
                                </p>
                            </div>

                            <ChevronDown
                                size={14}
                                className="text-slate-400"
                            />
                        </button>

                        {isProfileOpen && (
                            <div
                                role="menu"
                                aria-label="Profilmenü"
                                className="absolute right-0 top-12 z-30 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                            >
                                <Link
                                    to="/profile"
                                    role="menuitem"
                                    onClick={() => setIsProfileOpen(false)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
                                >
                                    <CircleUserRound size={16}/>
                                    Mein Profil
                                </Link>

                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                                >
                                    <LogOut size={16}/>
                                    Abmelden
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}