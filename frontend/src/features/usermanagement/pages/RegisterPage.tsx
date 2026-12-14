import { Page, Form, SubmitButton } from '../components/AuthForm.styles'
import AuthFormField from '../components/AuthFormField'
import { useState, type SyntheticEvent } from 'react'
import { apiClient } from '../../../shared/api/apiClient'
import { ApiError } from '../../../shared/api/apiError'
import { useAuth } from '../../../shared/auth/useAuth'
import type { AuthResponse, RegisterRequest } from '../../../shared/auth/authTypes'

export default function RegisterPage() {
    const { login } = useAuth()
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [registerError, setRegisterError] = useState<string | null>(null)

    const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault()
        setRegisterError(null)

        try {
            const request: RegisterRequest = {
                firstName,
                lastName,
                email,
                password,
            }

            const response = await apiClient.post<AuthResponse>(
                '/api/auth/register',
                request,
            )

            if (response) {
                login(response)
            }
        } catch (error) {
            if (error instanceof ApiError && error.status === 409) {
                setRegisterError('Diese E-Mail-Adresse ist bereits registriert')
            } else {
                setRegisterError('Registrierung fehlgeschlagen')
            }
        }
    }

    return (
        <Page>
            <h2>Register</h2>
            <Form onSubmit={handleSubmit}>
                <AuthFormField
                    id="firstName"
                    label="Vorname"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    required
                />

                <AuthFormField
                    id="lastName"
                    label="Nachname"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    required
                />

                <AuthFormField
                    id="email"
                    label="E-Mail-Adresse"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <AuthFormField
                    id="password"
                    label="Passwort"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                {registerError && <p role="alert">{registerError}</p>}

                <SubmitButton type="submit">Registrieren</SubmitButton>
            </Form>
        </Page>
    )
}