import { apiClient } from './client';
import type { ApiUser } from './types';

export const usersApi = {
  me(token?: string) {
    return apiClient.request<ApiUser>('/users/me', { token });
  },

  patchMe(
    body: {
      displayName?: string;
      bio?: string;
      isPrivate?: boolean;
      username?: string;
      favoriteSports?: string[];
      hasCompletedOnboarding?: boolean;
      avatarUrl?: string | null;
    },
    token?: string,
  ) {
    return apiClient.request<ApiUser>('/users/me', {
      method: 'PATCH',
      token,
      body: JSON.stringify(body),
    });
  },

  byId(id: string, token?: string) {
    return apiClient.request<ApiUser>(`/users/${id}`, { token });
  },

  search(q: string, token?: string) {
    return apiClient.request<ApiUser[]>(`/users/search?q=${encodeURIComponent(q)}`, {
      token,
    });
  },
};
