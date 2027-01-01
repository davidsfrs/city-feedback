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

export type LoginRequest = {
    email: string
    password: string
}

export type RegisterRequest = {
    firstName: string
    lastName: string
    email: string
    password: string
}
