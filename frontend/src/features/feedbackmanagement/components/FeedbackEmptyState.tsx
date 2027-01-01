import {type LucideIcon, Search} from 'lucide-react'

type FeedbackEmptyStateProps = {
    text: string
    icon?: LucideIcon
}

export default function FeedbackEmptyState({
                                               text,
                                               icon: Icon = Search,
                                           }: FeedbackEmptyStateProps) {
    return (
        <div
            className="grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <div>
                <Icon className="mx-auto mb-3 text-slate-300" size={28}/>
                <p className="text-sm font-medium text-slate-500">
                    {text}
                </p>
            </div>
        </div>
    )
}
