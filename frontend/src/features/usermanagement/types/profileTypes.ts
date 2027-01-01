export type UserProfile = {
    id: string
    firstName: string
    lastName: string
    email: string
    role: string
    accountStatus: string
}

export type UpdateOwnProfileRequest = {
    firstName: string
    lastName: string
}
