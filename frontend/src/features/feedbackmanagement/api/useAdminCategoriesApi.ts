import { useCallback } from 'react'
import { useAuthenticatedApi } from '../../../shared/api/useAuthenticatedApi'
import type { Category } from '../types/category'

export type CreateCategoryRequest = {
    name: string
    description: string
}

export type UpdateCategoryRequest = Partial<CreateCategoryRequest> & {
    active?: boolean
}

export function useAdminCategoriesApi() {
    const { get, post, patch } = useAuthenticatedApi()

    const getAllCategories = useCallback(
        () => get<Category[]>('/api/admin/categories'),
        [get],
    )

    const createCategory = useCallback(
        (request: CreateCategoryRequest) =>
            post<Category>('/api/admin/categories', request),
        [post],
    )

    const updateCategory = useCallback(
        (categoryId: string, request: UpdateCategoryRequest) =>
            patch<Category>(`/api/admin/categories/${categoryId}`, request),
        [patch],
    )

    return {
        getAllCategories,
        createCategory,
        updateCategory,
    }
}
