export type FeedbackStatusMeta = {
    label: string
    className: string
}

export type FeedbackStatusTransition = {
    value: string
    label: string
}

export const feedbackStatusMeta: Record<string, FeedbackStatusMeta> = {
    SUBMITTED: {
        label: 'Eingereicht',
        className: 'bg-blue-50 text-blue-700 ring-blue-200',
    },
    UNDER_REVIEW: {
        label: 'Wird geprüft',
        className: 'bg-amber-50 text-amber-700 ring-amber-200',
    },
    ACCEPTED: {
        label: 'Angenommen',
        className: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
    },
    REJECTED: {
        label: 'Abgelehnt',
        className: 'bg-red-50 text-red-700 ring-red-200',
    },
    IN_PROGRESS: {
        label: 'In Bearbeitung',
        className: 'bg-violet-50 text-violet-700 ring-violet-200',
    },
    RESOLVED: {
        label: 'Erledigt',
        className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    },
}

export const feedbackStatusOptions = Object.entries(feedbackStatusMeta).map(
    ([value, meta]) => ({
        value,
        label: meta.label,
    }),
)

export const feedbackStatusTransitions: Record<
    string,
    FeedbackStatusTransition[]
> = {
    SUBMITTED: [{ value: 'UNDER_REVIEW', label: 'Wird geprüft' }],
    UNDER_REVIEW: [
        { value: 'ACCEPTED', label: 'Angenommen' },
        { value: 'REJECTED', label: 'Abgelehnt' },
    ],
    ACCEPTED: [{ value: 'IN_PROGRESS', label: 'In Bearbeitung' }],
    IN_PROGRESS: [{ value: 'RESOLVED', label: 'Erledigt' }],
    REJECTED: [],
    RESOLVED: [],
}

export const feedbackStatusTimelineSteps = [
    { value: 'SUBMITTED', label: feedbackStatusMeta.SUBMITTED.label },
    { value: 'UNDER_REVIEW', label: feedbackStatusMeta.UNDER_REVIEW.label },
    { value: 'ACCEPTED', label: feedbackStatusMeta.ACCEPTED.label },
    { value: 'IN_PROGRESS', label: feedbackStatusMeta.IN_PROGRESS.label },
    { value: 'RESOLVED', label: feedbackStatusMeta.RESOLVED.label },
]

export function getFeedbackStatusMeta(status: string): FeedbackStatusMeta {
    return (
        feedbackStatusMeta[status] ?? {
            label: status,
            className: 'bg-slate-50 text-slate-600 ring-slate-200',
        }
    )
}
