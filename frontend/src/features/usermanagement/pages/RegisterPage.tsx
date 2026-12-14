import { useState, type SyntheticEvent } from 'react'
import { apiClient } from '../../../shared/api/apiClient'
import { ApiError } from '../../../shared/api/apiError'
import { useAuth, type AuthResponse } from '../../../shared/auth/AuthContext'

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
            const response = await apiClient.post<AuthResponse>(
                '/api/auth/register',
                {
                    firstName,
                    lastName,
                    email,
                    password,
                },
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
        <div>
            <h2>Register</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="firstName">Vorname</label>
                    <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="lastName">Nachname</label>
                    <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="email">E-Mail-Adresse</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="password">Passwort</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </div>
                {registerError && <p role="alert">{registerError}</p>}
                <button type="submit">Registrieren</button>
            </form>
        </div>
    )
}