import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RegisterPage from '../../../src/features/usermanagement/pages/RegisterPage'

describe('RegisterPage', () => {
    it('renders first name and last name fields', () => {
        render(<RegisterPage />)

        expect(screen.getByLabelText('Vorname')).toHaveAttribute('type', 'text')
        expect(screen.getByLabelText('Nachname')).toHaveAttribute('type', 'text')
    })

    it('renders email and password fields', () => {
        render(<RegisterPage />)

        expect(screen.getByLabelText('E-Mail-Adresse')).toHaveAttribute('type', 'email')
        expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'password')
    })

    it('requires all registration fields', () => {
        render(<RegisterPage />)

        expect(screen.getByLabelText('Vorname')).toBeRequired()
        expect(screen.getByLabelText('Nachname')).toBeRequired()
        expect(screen.getByLabelText('E-Mail-Adresse')).toBeRequired()
        expect(screen.getByLabelText('Passwort')).toBeRequired()
    })

    it('requires a password with at least eight characters', () => {
        render(<RegisterPage />)

        expect(screen.getByLabelText('Passwort'))
            .toHaveAttribute('minlength', '8')
    })

    it('renders a registration submit button', () => {
        render(<RegisterPage />)

        expect(
            screen.getByRole('button', { name: 'Registrieren' }),
        ).toHaveAttribute('type', 'submit')
    })
})