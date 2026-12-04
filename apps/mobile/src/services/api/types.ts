export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: {
    id: string;
    email: string;
    username: string;
    displayName: string;
    isPro: boolean;
    xp: number;
    hasCompletedOnboarding?: boolean;
  };
};

export type ApiUser = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  isPrivate: boolean;
  isPro: boolean;
  xp: number;
  hasCompletedOnboarding?: boolean;
  favoriteSports?: string[];
  createdAt?: string;
};

export type ApiActivity = {
  id: string;
  userId: string;
  type: string;
  source: string;
  status: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  distanceMeters: number;
  description?: string;
  visibility: string;
  photoUrl?: string;
  createdAt: string;
};

export type ApiChallenge = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  goalType: string;
  goalTarget: number;
  status: string;
  startsAt: string;
  endsAt: string;
  isPrivate: boolean;
  inviteCode: string;
  createdAt: string;
};

export type PresignedUpload = {
  mediaId: string;
  objectKey: string;
  uploadUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
};
