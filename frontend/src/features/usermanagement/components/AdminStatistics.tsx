import {
    BarChart3,
    CircleUserRound,
    FileText,
    UserCog,
    Users,
} from 'lucide-react'
import type { UserProfile } from '../types/profileTypes'

type AdminStatisticsProps = {
    users: UserProfile[]
    feedbackCount?: number
    activeCategoryCount?: number
}

export default function AdminStatistics({
                                            users,
                                            feedbackCount,
                                            activeCategoryCount,
                                        }: AdminStatisticsProps) {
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
            hint: 'Alle registrierten Konten',
            icon: Users,
            iconClassName: 'bg-blue-50 text-[#2457A6]',
        },
        {
            label: 'Bürger:innen',
            value: citizenCount,
            hint: 'Registrierte Bürgerkonten',
            icon: CircleUserRound,
            iconClassName: 'bg-teal-50 text-[#168b87]',
        },
        {
            label: 'Mitarbeitende',
            value: staffCount,
            hint: 'Konten der Stadtverwaltung',
            icon: UserCog,
            iconClassName: 'bg-violet-50 text-violet-600',
        },
        ...(feedbackCount !== undefined && activeCategoryCount !== undefined
            ? [
                {
                    label: 'Anliegen',
                    value: feedbackCount,
                    hint: 'Alle eingegangenen Anliegen',
                    icon: FileText,
                    iconClassName: 'bg-amber-50 text-amber-600',
                },
                {
                    label: 'Aktive Kategorien',
                    value: activeCategoryCount,
                    hint: 'Aktuell nutzbare Themenbereiche',
                    icon: BarChart3,
                    iconClassName: 'bg-emerald-50 text-emerald-600',
                },
            ]
            : []),
    ]

    return (
        <section
            aria-label={
                feedbackCount !== undefined && activeCategoryCount !== undefined
                    ? 'Administrationsstatistiken'
                    : 'Benutzerstatistiken'
            }
            className={`grid gap-4 sm:grid-cols-2 ${
                feedbackCount !== undefined && activeCategoryCount !== undefined
                    ? 'xl:grid-cols-5'
                    : 'lg:grid-cols-3'
            }`}
        >
            {statistics.map((statistic) => {
                const Icon = statistic.icon

                return (
                    <div
                        key={statistic.label}
                        role="group"
                        aria-label={statistic.label}
                        className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-500">
                                    {statistic.label}
                                </p>
                                <p className="mt-2 text-3xl font-bold tracking-tight text-[#172B4D]">
                                    {statistic.value.toLocaleString('de-DE')}
                                </p>
                            </div>
                            <div
                                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${statistic.iconClassName}`}
                            >
                                <Icon size={21} aria-hidden="true" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-slate-400">
                            {statistic.hint}
                        </p>
                    </div>
                )
            })}
        </section>
    )
}
