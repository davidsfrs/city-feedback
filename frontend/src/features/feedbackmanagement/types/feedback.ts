export type Feedback = {
    id: string
    title: string
    description: string
    createdAt: string
    updatedAt: string
    status: string
    citizenId: string
    categoryId: string
}

export type StaffFeedback = Feedback & {
    citizenFirstName: string
    citizenLastName: string
    citizenEmail: string
}
