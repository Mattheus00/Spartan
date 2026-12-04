import { apiClient } from './client';

export const billingApi = {
  entitlements(token?: string) {
    return apiClient.request<{
      isPro: boolean;
      productId: string | null;
      expiresAt: string | null;
      updatedAt: string | null;
    }>('/billing/entitlements', { token });
  },
};
