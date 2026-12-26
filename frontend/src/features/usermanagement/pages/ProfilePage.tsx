import { useEffect, useState, type SubmitEvent } from 'react'
import { useAuth } from '../../../shared/auth/useAuth'
import {getOwnProfile, updateOwnProfile} from '../api/profileApi'
import type { UserProfile } from '../types/profileTypes'

const roleLabels: Record<string, string> = {
    CITIZEN: 'Bürger',
    STAFF: 'Mitarbeiter',
    ADMIN: 'Administrator',
}

export default function ProfilePage() {
    const { token } = useAuth()
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loadError, setLoadError] = useState(false)
    const [saveSuccess, setSaveSuccess] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)

    useEffect(() => {
        if (!token) {
            return
        }

        let ignore = false

        getOwnProfile(token)
            .then((response) => {
                if (ignore) {
                    return
                }

                if (!response) {
                    setLoadError(true)
                    return
                }

                setProfile(response)
                setLoadError(false)
            })
            .catch(() => {
                if (!ignore) {
                    setLoadError(true)
                }
            })

        return () => {
            ignore = true
        }
    }, [token])

    if (loadError) {
        return (
            <p role="alert">
                Das Profil konnte nicht geladen werden.
            </p>
        )
    }

    if (!profile) {
        return null
    }

    function handleNameChange(field: 'firstName' | 'lastName', value: string) {
        setSaveSuccess(false)
        setSaveError(null)

        setProfile((currentProfile) =>
            currentProfile
                ? { ...currentProfile, [field]: value }
                : null,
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

        try {
            const updatedProfile = await updateOwnProfile(
                {
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                },
                token,
            )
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
        <form onSubmit={handleSubmit}>
            <label htmlFor="firstName">Vorname</label>
            <input
                id="firstName"
                type="text"
                value={profile.firstName}
                onChange={(event) =>
                    handleNameChange('firstName', event.target.value)
                }
            />

            <label htmlFor="lastName">Nachname</label>
            <input
                id="lastName"
                type="text"
                value={profile.lastName}
                onChange={(event) =>
                    handleNameChange('lastName', event.target.value)
                }
            />

            <label htmlFor="email">E-Mail-Adresse</label>
            <input
                id="email"
                type="email"
                value={profile.email}
                readOnly
            />

            <label htmlFor="role">Benutzerrolle</label>
            <input
                id="role"
                type="text"
                value={roleLabels[profile.role] ?? profile.role}
                readOnly
            />
            <button type="submit">Speichern</button>
            {saveSuccess && (
                <p role="status">
                    Das Profil wurde erfolgreich aktualisiert.
                </p>
            )}
            {saveError && (
                <p role="alert">
                    {saveError}
                </p>
            )}
        </form>
    )
}