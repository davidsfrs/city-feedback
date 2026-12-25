import { useEffect, useState } from 'react'
import { useAuth } from '../../../shared/auth/useAuth'
import { getOwnProfile } from '../api/profileApi'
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

    return (
        <div>
            <label htmlFor="firstName">Vorname</label>
            <input
                id="firstName"
                type="text"
                value={profile.firstName}
                readOnly
            />

            <label htmlFor="lastName">Nachname</label>
            <input
                id="lastName"
                type="text"
                value={profile.lastName}
                readOnly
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
        </div>
    )
}