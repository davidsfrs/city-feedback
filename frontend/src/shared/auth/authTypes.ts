export type AuthResponse = {
    token: string
    tokenType: string
    userId: string
    email: string
    role: string
}

export type AuthUser = {
    userId: string
    email: string
    role: string
}