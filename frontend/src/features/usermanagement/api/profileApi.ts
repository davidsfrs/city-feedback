import {apiClient} from "../../../shared/api/apiClient.ts";
import type {UpdateOwnProfileRequest, UserProfile} from "../types/profileTypes.ts";

export function getOwnProfile(token: string) {
    return apiClient.get<UserProfile>('/api/users/me', token)
}

export function updateOwnProfile(
    request: UpdateOwnProfileRequest,
    token: string,
) {
    return apiClient.patch<UserProfile>('/api/users/me', request, token)
}