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

  async logout(token?: string) {
    const { secureTokens } = await import('../storage/secureTokens');
    const refreshToken = await secureTokens.getRefreshToken();
    return apiClient.request<void>('/auth/logout', {
      method: 'POST',
      token,
      body: JSON.stringify({ refreshToken }),
    });
  },

  oauthGoogle(idToken: string) {
    return apiClient.request<TokenResponse>('/auth/oauth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  oauthApple(idToken: string) {
    return apiClient.request<TokenResponse>('/auth/oauth/apple', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  forgotPassword(email: string) {
    return apiClient.request<{ status: string }>('/auth/password/forgot', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(email: string, newPassword: string) {
    return apiClient.request<{ status: string; message?: string }>(
      '/auth/password/reset',
      {
        method: 'POST',
        body: JSON.stringify({ email, newPassword }),
      },
    );
  },
};
