import { apiClient } from './client';
import type { ApiChallenge } from './types';

export type CreateChallengeInput = {
  title: string;
  description?: string;
  goalType: string;
  goalTarget: number;
  startsAt?: string;
  endsAt?: string;
  isPrivate?: boolean;
};

export const challengesApi = {
  list(token: string) {
    return apiClient.request<ApiChallenge[]>('/challenges', { token });
  },

  create(token: string, input: CreateChallengeInput) {
    return apiClient.request<ApiChallenge>('/challenges', {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    });
  },

  byId(token: string, id: string) {
    return apiClient.request<ApiChallenge>(`/challenges/${id}`, { token });
  },

  leaderboard(token: string, id: string) {
    return apiClient.request<Array<{ userId: string; rank: number; points: number }>>(
      `/challenges/${id}/leaderboard`,
      { token },
    );
  },

  invite(token: string, id: string, inviteeUsername: string) {
    return apiClient.request<unknown>(`/challenges/${id}/invites`, {
      method: 'POST',
      token,
      body: JSON.stringify({ inviteeUsername }),
    });
  },
};
