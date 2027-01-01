import { useEffect, useState } from 'react'
import {
    ArrowRight,
    BarChart3,
    Users,
} from 'lucide-react'
import { Link } from 'react-router'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import { useAdminCategoriesApi } from '../../feedbackmanagement/api/useAdminCategoriesApi'
import type { Category } from '../../feedbackmanagement/types/category'
import type { Feedback } from '../../feedbackmanagement/types/feedback'
import { useAdminUsersApi } from '../api/useAdminUsersApi'
import AdminStatistics from '../components/AdminStatistics'
import type { UserProfile } from '../types/profileTypes'

type AdminOverviewData = {
    users: UserProfile[]
    feedbacks: Feedback[]
    categories: Category[]
}

type QuickAccessItem = {
    to: string
    title: string
    description: string
    icon: typeof Users
    iconClassName: string
}

const quickAccessItems: QuickAccessItem[] = [
    {
        to: '/admin/users',
        title: 'Nutzerverwaltung',
        description: 'Konten, Rollen und Zugänge verwalten',
        icon: Users,
        iconClassName: 'bg-blue-50 text-blue-700',
    },
    {
        to: '/admin/categories',
        title: 'Kategorien',
        description: 'Themenbereiche erstellen und bearbeiten',
        icon: BarChart3,
        iconClassName: 'bg-teal-50 text-teal-700',
    },
]

export default function AdminDashboard() {
    const { get } = useAuthenticatedApi()
    const { getAllUsers } = useAdminUsersApi()
    const { getAllCategories } = useAdminCategoriesApi()

    const [overview, setOverview] = useState<AdminOverviewData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)

    useEffect(() => {
        let isMounted = true

        async function loadOverview() {
            try {
                const [users, feedbacks, categories] = await Promise.all([
                    getAllUsers(),
                    get<Feedback[]>('/api/staff/feedbacks'),
                    getAllCategories(),
                ])

                if (!isMounted) {
                    return
                }

                if (!users || !feedbacks || !categories) {
                    setLoadError(true)
                    return
                }

                setOverview({ users, feedbacks, categories })
                setLoadError(false)
            } catch {
                if (isMounted) {
                    setLoadError(true)
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        void loadOverview()

        return () => {
            isMounted = false
        }
    }, [get, getAllUsers, getAllCategories])

    const activeCategoryCount =
        overview?.categories.filter((category) => category.active).length ?? 0

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">
                    Administrationsübersicht
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Nutzer, Inhalte und Systeme zentral verwalten
                </p>
            </div>

            {isLoading && (
                <p
                    role="status"
                    className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
                >
                    Administrationsübersicht wird geladen.
                </p>
            )}

            {!isLoading && loadError && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    Die Kennzahlen konnten nicht geladen werden. Bitte versuche es erneut.
                </p>
            )}

            {!isLoading && !loadError && overview && (
                <>
                    <AdminStatistics
                        users={overview.users}
                        feedbackCount={overview.feedbacks.length}
                        activeCategoryCount={activeCategoryCount}
                    />

                    <section className="mt-8" aria-labelledby="quick-access-heading">
                        <div className="mb-5">
                            <h2
                                id="quick-access-heading"
                                className="text-xl font-bold tracking-[-.02em] text-[#172B4D]"
                            >
                                Schnellzugriff
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Häufig verwendete Verwaltungsbereiche
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            {quickAccessItems.map((item) => {
                                const Icon = item.icon

                                return (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        className="group block rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 focus:outline-none focus:ring-3 focus:ring-blue-100"
                                    >
                                        <div
                                            className={`grid h-11 w-11 place-items-center rounded-xl ${item.iconClassName}`}
                                        >
                                            <Icon size={21} aria-hidden="true" />
                                        </div>
                                        <h3 className="mt-5 font-bold text-[#172B4D]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {item.description}
                                        </p>
                                        <span className="mt-5 flex items-center gap-1 text-xs font-bold text-[#2457A6]">
                                            Öffnen
                                            <ArrowRight
                                                size={14}
                                                className="transition group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    </Link>
                                )
                            })}
                        </div>
                    </section>
                </>
            )}
        </div>
    )
}
