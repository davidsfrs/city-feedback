import {getFeedbackStatusMeta} from '../utils/feedbackStatus'

type FeedbackStatusBadgeProps = {
    status: string
}

export default function FeedbackStatusBadge({
                                                status,
                                            }: FeedbackStatusBadgeProps) {
    const meta = getFeedbackStatusMeta(status)

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${meta.className}`}
        >
            {meta.label}
        </span>
    )
}
