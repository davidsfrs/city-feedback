import { type ReactNode, useState } from 'react'
import { AuthContext } from './AuthContext'
import type { AuthResponse } from './authTypes'

const SESSION_STORAGE_KEY = 'cityfeedback.auth'

function readStoredSession(): AuthResponse | null {
    try {
        const storedSession = sessionStorage.getItem(SESSION_STORAGE_KEY)

        if (!storedSession) {
            return null
        }

        const parsed: unknown = JSON.parse(storedSession)

        if (
            typeof parsed !== 'object' ||
            parsed === null ||
            !('token' in parsed) ||
            !('tokenType' in parsed) ||
            !('userId' in parsed) ||
            !('email' in parsed) ||
            !('role' in parsed)
        ) {
            sessionStorage.removeItem(SESSION_STORAGE_KEY)
            return null
        }

        const session = parsed as Record<string, unknown>

        const hasValidProperties = [
            session.token,
            session.tokenType,
            session.userId,
            session.email,
            session.role,
        ].every((value) => typeof value === 'string')

        if (!hasValidProperties) {
            sessionStorage.removeItem(SESSION_STORAGE_KEY)
            return null
        }

        return parsed as AuthResponse
    } catch {
        try {
            sessionStorage.removeItem(SESSION_STORAGE_KEY)
        } catch {
            // Session-Speicher ist möglicherweise nicht verfügbar.
        }

        return null
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<AuthResponse | null>(readStoredSession)

    const login = (response: AuthResponse) => {
        try {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(response))
        } catch {
            // Die Anmeldung funktioniert auch ohne verfügbare Speicherung.
        }

        setSession(response)
    }

    const logout = () => {
        try {
            sessionStorage.removeItem(SESSION_STORAGE_KEY)
        } catch {
            // Die lokale Sitzung wird auch ohne verfügbaren Session Storage beendet.
        }

        setSession(null)
    }

    const user = session
        ? {
              userId: session.userId,
              email: session.email,
              role: session.role,
          }
        : null

    return (
        <AuthContext.Provider
            value={{
                token: session?.token ?? null,
                user,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
