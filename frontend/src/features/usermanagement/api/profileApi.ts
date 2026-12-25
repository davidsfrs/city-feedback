import {apiClient} from "../../../shared/api/apiClient.ts";
import type {UserProfile} from "../types/profileTypes.ts";

export function getOwnProfile(token: string) {
    return apiClient.get<UserProfile>('/api/users/me', token)
}