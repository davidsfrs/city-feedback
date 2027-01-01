import type {ReactNode} from 'react'

type FeedbackSectionHeaderProps = {
    title: string
    subtitle?: string
    action?: ReactNode
}

export default function FeedbackSectionHeader({
                                                  title,
                                                  subtitle,
                                                  action,
                                              }: FeedbackSectionHeaderProps) {
    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h2 className="text-xl font-bold tracking-[-.02em] text-[#172B4D]">
                    {title}
                </h2>

                {subtitle && (
                    <p className="mt-1 text-sm text-slate-500">
                        {subtitle}
                    </p>
                )}
            </div>

            {action}
        </div>
    )
}
