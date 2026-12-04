export type SyncStatus =
  | 'LOCAL_DRAFT'
  | 'PENDING'
  | 'UPLOADING'
  | 'SYNCED'
  | 'FAILED';

export type ActivityType =
  | 'STRENGTH'
  | 'RUNNING'
  | 'WALKING'
  | 'CYCLING'
  | 'FUNCTIONAL'
  | 'SWIMMING'
  | 'OTHER';

export type ActivitySource =
  | 'MANUAL'
  | 'STRAVA'
  | 'HEALTH_KIT'
  | 'HEALTH_CONNECT';

export type ActivityStatus =
  | 'PENDING'
  | 'VALIDATED'
  | 'UNDER_REVIEW'
  | 'REJECTED';

export type Visibility = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';

export type ChallengeGoalType =
  | 'POINTS'
  | 'WORKOUTS'
  | 'DISTANCE'
  | 'DURATION';

export type ChallengeStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'ACTIVE'
  | 'FINISHED';

export type LevelName =
  | 'Recruta'
  | 'Soldado'
  | 'Guerreiro'
  | 'Hoplita'
  | 'Elite'
  | 'Lenda';

export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
  level: number;
  levelName: LevelName;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  longestStreak: number;
  totalWorkouts: number;
  friendsCount: number;
  achievementsCount: number;
  isPrivate: boolean;
  isPro: boolean;
  favoriteSports: ActivityType[];
  createdAt: string;
}

export interface UserStats {
  weeklyPoints: number;
  weeklyWorkouts: number;
  weeklyMinutes: number;
  monthlyDistanceMeters: number;
  activeDaysThisWeek: boolean[];
}

export interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  source: ActivitySource;
  status: ActivityStatus;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  distanceMeters?: number;
  photoUrl?: string;
  description?: string;
  xpAwarded?: number;
  pointsAwarded?: number;
  challengeIds: string[];
  visibility: Visibility;
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  identity: 'THE_30' | 'CENTURY' | 'ENDURANCE' | 'BROTHERHOOD' | 'CUSTOM';
  ownerId: string;
  startDate: string;
  endDate: string;
  timezone: string;
  goalType: ChallengeGoalType;
  goalValue: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  status: ChallengeStatus;
  participantCount: number;
  participantLimit: number;
  allowedActivityTypes: ActivityType[];
  requirePhoto: boolean;
  modalityLabel: string;
  currentUserProgress?: number;
  currentUserPosition?: number;
  daysRemaining?: number;
  participantAvatars: string[];
  isOfficial: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  position: number;
  points: number;
  completedActivities: number;
  positionChange: number;
  isCurrentUser: boolean;
}

export interface Post {
  id: string;
  userId: string;
  activityId?: string;
  type:
    | 'CHECK_IN'
    | 'RUNNING'
    | 'CYCLING'
    | 'WALKING'
    | 'ACHIEVEMENT'
    | 'CHALLENGE_COMPLETE'
    | 'COMPETITION_RESULT';
  displayName: string;
  username: string;
  avatarUrl?: string;
  createdAt: string;
  activityType?: ActivityType;
  title: string;
  durationSeconds?: number;
  distanceMeters?: number;
  paceLabel?: string;
  photoUrl?: string;
  pointsAwarded?: number;
  challengeName?: string;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  description?: string;
}

export interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface NotificationItem {
  id: string;
  type:
    | 'LIKE'
    | 'INVITE'
    | 'RANKING'
    | 'SYNC'
    | 'ACHIEVEMENT'
    | 'REMINDER'
    | 'COMMENT';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  avatarUrl?: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  text: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  traceId?: string;
}
