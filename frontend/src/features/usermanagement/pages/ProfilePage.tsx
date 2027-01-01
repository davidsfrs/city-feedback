import { type SubmitEvent, useEffect, useState } from 'react'

import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import { useAuth } from '../../../shared/auth/useAuth'
import type { UpdateOwnProfileRequest, UserProfile } from '../types/profileTypes'

const roleLabels: Record<string, string> = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
}

const inputClassName =
    'mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-normal text-[#172B4D] outline-none transition focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100'

export default function ProfilePage() {
    const { token } = useAuth()
    const { get, patch } = useAuthenticatedApi()

    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loadError, setLoadError] = useState(false)
    const [saveSuccess, setSaveSuccess] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)

    useEffect(() => {
        if (!token) {
            return
        }

        let ignore = false

        async function loadProfile() {
            try {
                const response = await get<UserProfile>('/api/users/me')

                if (ignore) {
                    return
                }

                if (!response) {
                    setLoadError(true)
                    return
                }

                setProfile(response)
                setLoadError(false)
            } catch {
                if (!ignore) {
                    setLoadError(true)
                }
            }
        }

        void loadProfile()

        return () => {
            ignore = true
        }
    }, [token, get])

    if (loadError) {
        return (
            <div className="mx-auto max-w-2xl">
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    Das Profil konnte nicht geladen werden.
                </p>
            </div>
        )
    }

    if (!profile) {
        return (
            <div className="mx-auto max-w-2xl">
                <p
                    role="status"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600"
                >
                    Profil wird geladen...
                </p>
            </div>
        )
    }

    const displayName = `${profile.firstName} ${profile.lastName}`

    const initials = [profile.firstName.trim().charAt(0), profile.lastName.trim().charAt(0)]
        .join('')
        .toUpperCase()

    const displayRole = roleLabels[profile.role] ?? profile.role

    function handleNameChange(field: 'firstName' | 'lastName', value: string) {
        setSaveSuccess(false)
        setSaveError(null)

        setProfile((currentProfile) =>
            currentProfile ? { ...currentProfile, [field]: value } : null,
        )
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!profile || !token) {
            return
        }

        setSaveSuccess(false)
        setSaveError(null)

        if (!profile.firstName.trim()) {
            setSaveError('Der Vorname darf nicht leer sein.')
            return
        }

        if (!profile.lastName.trim()) {
            setSaveError('Der Nachname darf nicht leer sein.')
            return
        }

        const request: UpdateOwnProfileRequest = {
            firstName: profile.firstName,
            lastName: profile.lastName,
        }

        try {
            const updatedProfile = await patch<UserProfile>('/api/users/me', request)

            if (!updatedProfile) {
                setSaveError('Das Profil konnte nicht aktualisiert werden.')
                return
            }

            setProfile(updatedProfile)
            setSaveSuccess(true)
        } catch {
            setSaveError('Das Profil konnte nicht aktualisiert werden.')
        }
    }

    return (
        <div className="mx-auto max-w-2xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-[#172B4D]">Mein Profil</h1>

                <p className="mt-1 text-sm text-slate-500">
                    Persönliche Daten und Kontoeinstellungen
                </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                    <div
                        aria-hidden="true"
                        className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-blue-50 text-lg font-bold text-[#2457A6]"
                    >
                        {initials}
                    </div>

                    <div className="min-w-0">
                        <h2 className="break-words font-bold text-[#172B4D]">{displayName}</h2>

                        <p className="text-sm text-slate-500">{displayRole}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="firstName" className="text-sm font-bold text-slate-700">
                                Vorname
                            </label>

                            <input
                                id="firstName"
                                type="text"
                                maxLength={100}
                                autoComplete="given-name"
                                className={inputClassName}
                                value={profile.firstName}
                                onChange={(event) =>
                                    handleNameChange('firstName', event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label htmlFor="lastName" className="text-sm font-bold text-slate-700">
                                Nachname
                            </label>

                            <input
                                id="lastName"
                                type="text"
                                maxLength={100}
                                autoComplete="family-name"
                                className={inputClassName}
                                value={profile.lastName}
                                onChange={(event) =>
                                    handleNameChange('lastName', event.target.value)
                                }
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="email" className="text-sm font-bold text-slate-700">
                                E-Mail-Adresse
                            </label>

                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                className={`${inputClassName} read-only:bg-slate-50 read-only:text-slate-500`}
                                value={profile.email}
                                readOnly
                            />
                        </div>
                    </div>

                    {saveError && (
                        <p
                            role="alert"
                            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {saveError}
                        </p>
                    )}

                    {saveSuccess && (
                        <p
                            role="status"
                            className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                        >
                            Das Profil wurde erfolgreich aktualisiert.
                        </p>
                    )}

                    <div className="mt-6 flex justify-end">
                        <button
                            type="submit"
                            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#2457A6] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#1c4789] focus:outline-none focus:ring-3 focus:ring-blue-100 sm:w-auto"
                        >
                            Änderungen speichern
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
