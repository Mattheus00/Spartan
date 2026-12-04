import { apiClient } from './client';

export type IntegrationListResponse = {
  items: Array<{
    provider: string;
    status: string;
    lastSyncedAt?: string | null;
    updatedAt?: string;
  }>;
  configured: {
    strava: boolean;
    google: boolean;
    apple: boolean;
  };
};

export const integrationsApi = {
  list(token?: string) {
    return apiClient.request<IntegrationListResponse>('/integrations', { token });
  },

  startStrava(token?: string) {
    return apiClient.request<{ authorizeUrl: string; state: string }>(
      '/integrations/strava/start',
      { method: 'POST', token },
    );
  },

  syncHealth(
    input: {
      provider: 'APPLE_HEALTH' | 'HEALTH_CONNECT';
      activities?: Array<Record<string, unknown>>;
    },
    token?: string,
  ) {
    return apiClient.request<{
      provider: string;
      imported: number;
      received: number;
      status: string;
      lastSyncedAt: string;
      note?: string;
    }>('/integrations/health/sync', {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    });
  },
};
