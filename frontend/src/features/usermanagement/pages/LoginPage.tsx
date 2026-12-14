import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

import { apiClient } from '../../../shared/api/apiClient'
import { useAuth } from '../../../shared/auth/useAuth'
import type {
    AuthResponse,
    LoginRequest,
} from '../../../shared/auth/authTypes'
import AuthFormField from '../components/AuthFormField'

const dashboardPaths: Record<string, string> = {
    CITIZEN: '/citizen',
    STAFF: '/staff',
    ADMIN: '/admin',
}

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loginError, setLoginError] = useState<string | null>(null)

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
                const dashboardPath = dashboardPaths[response.role]

                if (!dashboardPath) {
                    setLoginError('Unbekannte Benutzerrolle')
                    return
                }

                login(response)
                navigate(dashboardPath, { replace: true })
            }
        } catch {
            setLoginError('Anmeldung fehlgeschlagen')
        }
    }

    return (
        <div>
            <div className="mb-7">
                <h2 className="text-3xl font-bold tracking-tight text-[#172B4D]">
                    Willkommen zurück
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Melden Sie sich an, um Ihre Anliegen zu verwalten.
                </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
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
                            autoComplete="current-password"
                            placeholder="Ihr Passwort"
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

                {loginError && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                    >
                        {loginError}
                    </p>
                )}

                <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2457A6] text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] focus:outline-none focus:ring-3 focus:ring-blue-100"
                >
                    Sicher anmelden
                    <ArrowRight size={17} />
                </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
                Noch kein Konto?{' '}
                <Link
                    to="/register"
                    className="font-bold text-[#2457A6] hover:underline"
                >
                    Jetzt registrieren
                </Link>
            </p>
        </div>
    )
}
