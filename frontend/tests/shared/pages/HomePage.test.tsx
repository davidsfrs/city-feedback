import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import HomePage from '../../../src/shared/pages/HomePage.tsx'

describe('HomePage', () => {
    it('renders the welcome heading', () => {
        render(<HomePage />)

        expect(
            screen.getByRole('heading', {
                name: 'Welcome to CityFeedback',
            }),
        ).toBeInTheDocument()
    })
})
