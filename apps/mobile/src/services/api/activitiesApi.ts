import { apiClient } from './client';
import type { ApiActivity } from './types';

export type CreateActivityInput = {
  type: string;
  source?: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  distanceMeters?: number;
  description?: string;
  visibility?: string;
  photoUrl?: string;
};

export const activitiesApi = {
  list(token: string) {
    return apiClient.request<ApiActivity[]>('/activities', { token });
  },

  create(token: string, input: CreateActivityInput, idempotencyKey: string) {
    return apiClient.request<ApiActivity>('/activities', {
      method: 'POST',
      token,
      body: JSON.stringify(input),
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    });
  },

  feed(token: string) {
    return apiClient.request<unknown[]>('/feed', { token });
  },
};
