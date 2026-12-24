import { Check, X } from 'lucide-react'

import { feedbackStatusMeta, feedbackStatusTimelineSteps } from '../utils/feedbackStatus'

type FeedbackStatusTimelineProps = {
    status: string
}

export default function FeedbackStatusTimeline({
                                                   status,
                                               }: FeedbackStatusTimelineProps) {
    const visibleStatusSteps =
        status === 'REJECTED'
            ? [
                ...feedbackStatusTimelineSteps.slice(0, 2),
                {
                    value: 'REJECTED',
                    label: feedbackStatusMeta.REJECTED.label,
                },
            ]
            : feedbackStatusTimelineSteps

    const currentStepIndex = visibleStatusSteps.findIndex(
        (step) => step.value === status,
    )

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-[#172B4D]">Statusverlauf</h2>

            <div className="mt-5">
                {visibleStatusSteps.map((step, index) => {
                    const completed = index < currentStepIndex
                    const current = index === currentStepIndex
                    const rejected = step.value === 'REJECTED'
                    const isCurrentRejection = rejected && current

                    return (
                        <div
                            key={step.value}
                            className="relative flex min-h-16 gap-3"
                        >
                            <div className="flex flex-col items-center">
                                <div
                                    className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                                        isCurrentRejection
                                            ? 'bg-red-50 text-red-600'
                                            : completed || current
                                                ? 'bg-[#2457A6] text-white'
                                                : 'bg-slate-100 text-slate-400'
                                    }`}
                                >
                                    {completed ? (
                                        <Check size={14} />
                                    ) : isCurrentRejection ? (
                                        <X size={14} />
                                    ) : (
                                        <span className="text-[10px] font-bold">
                                            {index + 1}
                                        </span>
                                    )}
                                </div>

                                {index < visibleStatusSteps.length - 1 && (
                                    <div
                                        className={`h-full w-0.5 ${
                                            completed
                                                ? 'bg-[#2457A6]'
                                                : 'bg-slate-100'
                                        }`}
                                    />
                                )}
                            </div>

                            <div className="pt-1">
                                <p
                                    className={`text-xs font-bold ${
                                        isCurrentRejection
                                            ? 'text-red-700'
                                            : completed || current
                                                ? 'text-slate-700'
                                                : 'text-slate-400'
                                    }`}
                                >
                                    {step.label}
                                </p>

                                {current && (
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Aktueller Status
                                    </p>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}
