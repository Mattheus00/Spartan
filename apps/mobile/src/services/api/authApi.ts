import { apiClient } from './client';
import type { TokenResponse } from './types';

export const authApi = {
  login(email: string, password: string) {
    return apiClient.request<TokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(input: { name: string; username: string; email: string; password: string }) {
    return apiClient.request<TokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  refresh(refreshToken: string) {
    return apiClient.request<TokenResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  logout(token?: string) {
    return apiClient.request<void>('/auth/logout', {
      method: 'POST',
      token,
    });
  },

  forgotPassword(email: string) {
    return apiClient.request<{ status: string }>('/auth/password/forgot', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
