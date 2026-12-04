import { apiClient } from './client';
import type { ApiUser } from './types';

export const usersApi = {
  me(token: string) {
    return apiClient.request<ApiUser>('/users/me', { token });
  },

  patchMe(
    token: string,
    body: { displayName?: string; bio?: string; isPrivate?: boolean },
  ) {
    return apiClient.request<ApiUser>('/users/me', {
      method: 'PATCH',
      token,
      body: JSON.stringify(body),
    });
  },

  byId(token: string, id: string) {
    return apiClient.request<ApiUser>(`/users/${id}`, { token });
  },

  search(token: string, q: string) {
    return apiClient.request<ApiUser[]>(`/users/search?q=${encodeURIComponent(q)}`, {
      token,
    });
  },
};
