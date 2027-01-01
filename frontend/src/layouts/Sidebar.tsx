import {
    ClipboardList,
    FileText,
    LayoutDashboard,
    LogOut,
    Plus,
    Tags,
    Users,
    type LucideIcon,
} from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { useAuth } from '../shared/auth/useAuth'
import BrandLogo from './BrandLogo'

type NavigationItem = {
    label: string
    to: string
    icon: LucideIcon
}

type SidebarProps = {
    onNavigate?: () => void
}

const citizenNavigation: NavigationItem[] = [
    { label: 'Übersicht', to: '/citizen', icon: LayoutDashboard },
    { label: 'Anliegen melden', to: '/citizen/feedback/new', icon: Plus },
    { label: 'Meine Anliegen', to: '/citizen/feedback', icon: FileText },
]

const staffNavigation: NavigationItem[] = [
    { label: 'Übersicht', to: '/staff', icon: LayoutDashboard },
    { label: 'Feedback verwalten', to: '/staff/feedback', icon: ClipboardList },
]

const adminNavigation: NavigationItem[] = [
    { label: 'Übersicht', to: '/admin', icon: LayoutDashboard },
    { label: 'Nutzerverwaltung', to: '/admin/users', icon: Users },
    { label: 'Kategorien', to: '/admin/categories', icon: Tags },
]

export default function Sidebar({ onNavigate }: SidebarProps) {
    const { user, logout } = useAuth()
    const { pathname } = useLocation()

    const navigationItems =
        user?.role === 'CITIZEN'
            ? citizenNavigation
            : user?.role === 'STAFF'
                ? staffNavigation
                : user?.role === 'ADMIN'
                    ? adminNavigation
                    : []

    function isActive(item: NavigationItem) {
        if (item.to === '/citizen') {
            return pathname === '/citizen'
        }

        if (item.to === '/citizen/feedback') {
            return (
                pathname === '/citizen/feedback' ||
                (pathname.startsWith('/citizen/feedback/') &&
                    pathname !== '/citizen/feedback/new')
            )
        }

        if (item.to === '/staff/feedback') {
            return (
                pathname === '/staff/feedback' ||
                pathname.startsWith('/staff/feedback/')
            )
        }

        if (item.to === '/admin') {
            return pathname === '/admin'
        }

        if (item.to === '/admin/users') {
            return pathname === '/admin/users' || pathname.startsWith('/admin/users/')
        }

        if (item.to === '/admin/categories') {
            return pathname === '/admin/categories' || pathname.startsWith('/admin/categories/')
        }

        return pathname === item.to
    }

    function handleLogout() {
        logout()
        onNavigate?.()
    }

    return (
        <aside className="flex h-screen w-[252px] shrink-0 flex-col bg-[#163D79]">
            <div className="border-b border-white/10 px-6 py-[18px]">
                <BrandLogo light />
            </div>

            <nav
                aria-label="Hauptnavigation"
                className="flex-1 space-y-1 px-3 py-6"
            >
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-blue-300">
                    Navigation
                </p>

                {navigationItems.map((item) => {
                    const Icon = item.icon
                    const active = isActive(item)

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            onClick={onNavigate}
                            aria-current={active ? 'page' : undefined}
                            className={[
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                                active
                                    ? 'bg-white text-[#2457A6] shadow-sm'
                                    : 'text-blue-100 hover:bg-white/10 hover:text-white',
                            ].join(' ')}
                        >
                            <Icon size={18} aria-hidden="true" />
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            <div className="border-t border-white/10 p-3">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-blue-100 hover:bg-white/10"
                >
                    <LogOut size={17} aria-hidden="true" />
                    Abmelden
                </button>
            </div>
        </aside>
    )
}
