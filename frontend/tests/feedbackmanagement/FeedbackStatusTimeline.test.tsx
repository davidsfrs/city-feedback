import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import FeedbackStatusTimeline from '../../src/features/feedbackmanagement/components/FeedbackStatusTimeline'

describe('FeedbackStatusTimeline', () => {
    it('shows a rejected status in red with an X icon', () => {
        render(<FeedbackStatusTimeline status="REJECTED" />)

        const rejectedLabel = screen.getByText('Abgelehnt')
        expect(rejectedLabel).toHaveClass('text-red-700')

        const rejectedStep = rejectedLabel.closest(
            '.relative.flex.min-h-16.gap-3',
        )
        const marker = rejectedStep?.querySelector('.grid.h-7.w-7')

        expect(marker).toHaveClass('bg-red-50', 'text-red-600')
        expect(marker?.querySelector('svg')).toBeInTheDocument()
        expect(screen.getByText('Aktueller Status')).toBeInTheDocument()
        expect(screen.queryByText('Angenommen')).not.toBeInTheDocument()
    })

    it('marks previous steps as completed when a feedback is rejected', () => {
        render(<FeedbackStatusTimeline status="REJECTED" />)

        const submittedLabel = screen.getByText('Eingereicht')
        const reviewLabel = screen.getByText('Wird geprüft')

        expect(submittedLabel).toHaveClass('text-slate-700')
        expect(reviewLabel).toHaveClass('text-slate-700')

        const submittedStep = submittedLabel.closest(
            '.relative.flex.min-h-16.gap-3',
        )
        const reviewStep = reviewLabel.closest(
            '.relative.flex.min-h-16.gap-3',
        )

        expect(
            submittedStep?.querySelector('.grid.h-7.w-7 svg'),
        ).toBeInTheDocument()
        expect(
            reviewStep?.querySelector('.grid.h-7.w-7 svg'),
        ).toBeInTheDocument()
    })

    it('keeps the active regular status blue', () => {
        render(<FeedbackStatusTimeline status="IN_PROGRESS" />)

        const currentLabel = screen.getByText('In Bearbeitung')
        expect(currentLabel).toHaveClass('text-slate-700')

        const currentStep = currentLabel.closest(
            '.relative.flex.min-h-16.gap-3',
        )
        const marker = currentStep?.querySelector('.grid.h-7.w-7')

        expect(marker).toHaveClass('bg-[#2457A6]', 'text-white')
        expect(screen.getByText('Aktueller Status')).toBeInTheDocument()
    })
})
