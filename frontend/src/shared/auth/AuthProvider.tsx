import { useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { AuthResponse } from './authTypes'

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<AuthResponse | null>(null)

    const login = (response: AuthResponse) => {
        setSession(response)
    }

    const logout = () => {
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
            value={{ token: session?.token ?? null, user, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    )
}