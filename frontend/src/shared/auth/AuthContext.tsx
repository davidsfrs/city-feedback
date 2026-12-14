import { createContext, useContext, useState, type ReactNode } from 'react'

export type AuthResponse = {
    token: string
    tokenType: string
    userId: string
    email: string
    role: string
}

type AuthUser = {
    userId: string
    email: string
    role: string
}

type AuthContextValue = {
    token: string | null
    user: AuthUser | null
    login: (response: AuthResponse) => void
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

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

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }

    return context
}