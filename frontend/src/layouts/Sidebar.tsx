import {
    LayoutDashboard,
    UserRound,
    type LucideIcon,
} from 'lucide-react'
import { NavLink } from 'react-router'

import { useAuth } from '../shared/auth/useAuth'
import BrandLogo from './BrandLogo'

type NavigationItem = {
    label: string
    to: string
    icon: LucideIcon
}

const dashboardRoutes: Record<
    string,
    { path: string; title: string; description: string }
> = {
    CITIZEN: {
        path: '/citizen',
        title: 'Bürgerbereich',
        description: 'Ihre Anliegen im Blick',
    },
    STAFF: {
        path: '/staff',
        title: 'Mitarbeiterbereich',
        description: 'Anliegen bearbeiten',
    },
    ADMIN: {
        path: '/admin',
        title: 'Administration',
        description: 'Systemverwaltung',
    },
}

type SidebarProps = {
    onNavigate?: () => void
}

export default function Sidebar({ onNavigate }: SidebarProps) {
    const { user, logout } = useAuth()

    const dashboard = user
        ? dashboardRoutes[user.role]
        : undefined

    const navigationItems: NavigationItem[] = [
        ...(dashboard
            ? [
                {
                    label: 'Übersicht',
                    to: dashboard.path,
                    icon: LayoutDashboard,
                },
            ]
            : []),
        {
            label: 'Profil',
            to: '/profile',
            icon: UserRound,
        },
    ]

    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-6 py-6">
                <BrandLogo />
            </div>

            <div className="px-6 py-6">
                <p className="text-sm font-bold text-[#172B4D]">
                    {dashboard?.title ?? 'Mein Bereich'}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    {dashboard?.description ?? 'CityFeedback'}
                </p>
            </div>

            <nav
                aria-label="Hauptnavigation"
                className="flex-1 space-y-1 px-3"
            >
                {navigationItems.map((item) => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                [
                                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                    isActive
                                        ? 'bg-blue-50 text-[#2457A6]'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#172B4D]',
                                ].join(' ')
                            }
                        >
                            <Icon size={19} strokeWidth={1.9} />
                            {item.label}
                        </NavLink>
                    )
                })}
            </nav>

            <div className="border-t border-slate-100 p-4">
                {user && (
                    <div className="mb-3 truncate px-2 text-xs text-slate-500">
                        {user.email}
                    </div>
                )}

                <button
                    type="button"
                    onClick={logout}
                    className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                    Abmelden
                </button>
            </div>
        </aside>
    )
}