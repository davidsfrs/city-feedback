import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

import { apiClient } from '../../../shared/api/apiClient'
import { ApiError } from '../../../shared/api/apiError'
import { useAuth } from '../../../shared/auth/useAuth'
import type {
    AuthResponse,
    RegisterRequest,
} from '../../../shared/auth/authTypes'
import AuthFormField from '../components/AuthFormField'

const dashboardPaths: Record<string, string> = {
    CITIZEN: '/citizen',
    STAFF: '/staff',
    ADMIN: '/admin',
}

export default function RegisterPage() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [registerError, setRegisterError] = useState<string | null>(null)

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setRegisterError(null)

        if (password !== confirmPassword) {
            setRegisterError('Die Passwörter stimmen nicht überein')
            return
        }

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
                const dashboardPath = dashboardPaths[response.role]

                if (!dashboardPath) {
                    setRegisterError('Unbekannte Benutzerrolle')
                    return
                }

                login(response)
                navigate(dashboardPath, { replace: true })
            }
        } catch (error) {
            if (error instanceof ApiError && error.status === 409) {
                setRegisterError(
                    'Diese E-Mail-Adresse ist bereits registriert',
                )
            } else {
                setRegisterError('Registrierung fehlgeschlagen')
            }
        }
    }

    return (
        <div>
            <div className="mb-7">
                <h2 className="text-3xl font-bold tracking-tight text-[#172B4D]">
                    Konto erstellen
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Registrieren Sie sich für CityFeedback.
                </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-3">
                    <AuthFormField
                        id="firstName"
                        label="Vorname"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        placeholder="Anna"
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
                        placeholder="Weber"
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        required
                    />
                </div>

                <AuthFormField
                    id="email"
                    label="E-Mail-Adresse"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@beispiel.de"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-slate-700"
                >
                    Passwort

                    <div className="relative mt-1.5">
                        <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="Mindestens 8 Zeichen"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={8}
                            required
                            className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 pr-12 text-sm text-slate-800 outline-none transition focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={
                                showPassword
                                    ? 'Passwort ausblenden'
                                    : 'Passwort anzeigen'
                            }
                            aria-pressed={showPassword}
                            className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-[#2457A6]"
                        >
                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>
                    </div>
                </label>

                <AuthFormField
                    id="confirmPassword"
                    label="Passwort bestätigen"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Passwort wiederholen"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    minLength={8}
                    required
                />

                {registerError && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                    >
                        {registerError}
                    </p>
                )}

                <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2457A6] text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] focus:outline-none focus:ring-3 focus:ring-blue-100"
                >
                    Jetzt registrieren
                    <ArrowRight size={17} />
                </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
                Bereits registriert?{' '}
                <Link
                    to="/login"
                    className="font-bold text-[#2457A6] hover:underline"
                >
                    Zur Anmeldung
                </Link>
            </p>
        </div>
    )
}