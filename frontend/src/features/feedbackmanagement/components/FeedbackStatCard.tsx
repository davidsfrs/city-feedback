import type {LucideIcon} from 'lucide-react'

type FeedbackStatCardProps = {
    id: string
    label: string
    value: number
    icon: LucideIcon
    tone?: 'blue' | 'teal' | 'amber' | 'purple' | 'green'
    hint?: string
}

const statTones = {
    blue: 'bg-blue-50 text-[#2457A6]',
    teal: 'bg-teal-50 text-[#168b87]',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-violet-50 text-violet-600',
    green: 'bg-emerald-50 text-emerald-600',
}

export default function FeedbackStatCard({
                                             id,
                                             label,
                                             value,
                                             icon: Icon,
                                             tone = 'blue',
                                             hint,
                                         }: FeedbackStatCardProps) {
    return (
        <div
            data-testid={id}
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]"
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {label}
                    </p>

                    <p className="mt-2 text-3xl font-bold tracking-tight text-[#172B4D]">
                        {value}
                    </p>
                </div>

                <div
                    className={`grid h-11 w-11 place-items-center rounded-xl ${statTones[tone]}`}
                >
                    <Icon size={21}/>
                </div>
            </div>

            {hint && (
                <p className="mt-3 text-xs text-slate-400">
                    {hint}
                </p>
            )}
        </div>
    )
}
