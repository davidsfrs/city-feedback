import { Users, CircleUserRound, UserCog } from 'lucide-react'
import type { UserProfile } from '../types/profileTypes'

type AdminStatisticsProps = {
    users: UserProfile[]
}

export default function AdminStatistics({ users }: AdminStatisticsProps) {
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
    )
}