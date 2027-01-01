import type {Feedback} from '../types/feedback'
import FeedbackStatusBadge from './FeedbackStatusBadge'

type FeedbackOverviewCardProps = {
    feedback: Feedback
    categoryName: string
    className?: string
}

export default function FeedbackOverviewCard({
                                                 feedback,
                                                 categoryName,
                                                 className = '',
                                             }: FeedbackOverviewCardProps) {
    return (
        <section
            className={`rounded-xl border border-slate-200 bg-white p-6 sm:p-8 ${className}`}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="break-all text-xs font-bold uppercase tracking-wider text-slate-400">
                        {feedback.id}
                    </p>

                    <h1 className="mt-2 text-2xl font-bold leading-tight tracking-[-.03em] text-[#172B4D]">
                        {feedback.title}
                    </h1>
                </div>

                <FeedbackStatusBadge status={feedback.status}/>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-100 pb-5 text-xs text-slate-500">
                <span>
                    <strong className="text-slate-700">Kategorie:</strong>{' '}
                    {categoryName}
                </span>

                <span>
                    <strong className="text-slate-700">Eingereicht:</strong>{' '}
                    {new Date(feedback.createdAt).toLocaleDateString('de-DE')}
                </span>
            </div>

            <h2 className="mt-6 text-sm font-bold text-[#172B4D]">
                Beschreibung
            </h2>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {feedback.description}
            </p>
        </section>
    )
}
