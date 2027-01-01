import { createContext } from 'react'
import type { AuthResponse, AuthUser } from './authTypes'

type AuthContextValue = {
    token: string | null
    user: AuthUser | null
    login: (response: AuthResponse) => void
    logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
