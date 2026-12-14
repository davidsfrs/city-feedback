import { Page, Form, SubmitButton } from '../components/AuthForm.styles'
import { useState, type SyntheticEvent } from 'react'
import {apiClient} from "../../../shared/api/apiClient.ts"
import { useAuth } from '../../../shared/auth/useAuth'
import type {
    AuthResponse,
    LoginRequest,
} from '../../../shared/auth/authTypes'
import AuthFormField from '../components/AuthFormField'



export default function LoginPage() {
    const { login } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loginError, setLoginError] = useState<string | null>(null)

    const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault()
        setLoginError(null)

        try {
            const request: LoginRequest = {
                email,
                password,
            }

            const response = await apiClient.post<AuthResponse>(
                '/api/auth/login',
                request,
            )

            if (response) {
                login(response)
            }
        } catch {
            setLoginError('Anmeldung fehlgeschlagen')
        }
    }

    return (
        <Page>
            <h2>Willkommen zurück</h2>
            <Form onSubmit={handleSubmit}>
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
                    autoComplete="current-password"
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                {loginError && <p role="alert">{loginError}</p>}

                <SubmitButton type="submit">Sicher anmelden</SubmitButton>
            </Form>
        </Page>
    )
}