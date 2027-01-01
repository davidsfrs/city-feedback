type FeedbackSubmitterCardProps = {
    name: string
    email: string
    initials?: string
    title?: string
}

export default function FeedbackSubmitterCard({
                                                  name,
                                                  email,
                                                  initials,
                                                  title = 'Eingereicht von',
                                              }: FeedbackSubmitterCardProps) {
    const derivedInitials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
    const displayInitials = initials ?? (derivedInitials || 'B')

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,77,.03)]">
            <h2 className="font-bold text-[#172B4D]">{title}</h2>

            <div className="mt-4 flex min-w-0 items-center gap-3">
                <div
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                    {displayInitials || 'B'}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-700">
                        {name}
                    </p>

                    <p className="truncate text-xs text-slate-400">
                        {email}
                    </p>
                </div>
            </div>
        </section>
    )
}
