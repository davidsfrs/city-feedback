import {ArrowRight} from 'lucide-react'
import {Link} from 'react-router'

import type {Feedback} from '../types/feedback'
import FeedbackStatusBadge from './FeedbackStatusBadge'

type FeedbackTableProps = {
    items: Feedback[]
    categoryNames: ReadonlyMap<string, string>
    getDetailPath: (feedback: Feedback) => string
    identifierDisplay?: 'short' | 'full'
    testIdPrefix?: string
    compact?: boolean
    dateLabel?: string
}

export default function FeedbackTable({
                                          items,
                                          categoryNames,
                                          getDetailPath,
                                          identifierDisplay = 'full',
                                          testIdPrefix,
                                          compact = false,
                                          dateLabel = 'Datum',
                                      }: FeedbackTableProps) {
    const gridColumns = compact
        ? 'md:grid-cols-[1.7fr_1fr_120px_140px_24px]'
        : 'md:grid-cols-[1.7fr_1fr_.8fr_.8fr_40px]'

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
                className={`hidden ${gridColumns} gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid`}
            >
                <span>Anliegen</span>
                <span>Kategorie</span>
                <span>{dateLabel}</span>
                <span>Status</span>
                <span/>
            </div>

            {items.map((feedback) => {
                const identifier =
                    identifierDisplay === 'short'
                        ? `ID · ${feedback.id.slice(0, 8)}`
                        : feedback.id

                return (
                    <Link
                        key={feedback.id}
                        data-testid={
                            testIdPrefix
                                ? `${testIdPrefix}${feedback.id}`
                                : undefined
                        }
                        to={getDetailPath(feedback)}
                        className={`grid w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-0 hover:bg-slate-50 ${gridColumns} md:items-center md:gap-4`}
                    >
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-[#172B4D]">
                                {feedback.title}
                            </div>

                            <div className="mt-1 text-xs text-slate-400">
                                {identifier}
                            </div>
                        </div>

                        <div className="text-xs font-medium text-slate-600">
                            {categoryNames.get(feedback.categoryId) ??
                                'Kategorie nicht verfügbar'}
                        </div>

                        <div className="text-xs text-slate-500">
                            {new Date(feedback.createdAt).toLocaleDateString(
                                'de-DE',
                            )}
                        </div>

                        <div>
                            <FeedbackStatusBadge status={feedback.status}/>
                        </div>

                        <ArrowRight
                            size={16}
                            className="hidden text-slate-300 md:block"
                        />
                    </Link>
                )
            })}
        </div>
    )
}
