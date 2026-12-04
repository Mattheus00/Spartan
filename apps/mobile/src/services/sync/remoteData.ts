import { env } from '../../config/env';
import type { Activity, ActivityType, Post } from '../../types/models';
import { activitiesApi } from '../api/activitiesApi';
import { secureTokens } from '../storage/secureTokens';
import { useAppStore } from '../../stores/appStore';
import { useAuthStore } from '../../stores/authStore';
import {
  deriveCurrentStreak,
  deriveLongestStreak,
  deriveWeeklyStats,
  scoreActivities,
} from '../../utils/workoutStats';

type ApiFeedPost = {
  id: string;
  activityId?: string | null;
  authorId: string;
  displayName?: string;
  username?: string;
  avatarUrl?: string | null;
  body?: string;
  activityType?: string | null;
  durationSeconds?: number | null;
  distanceMeters?: number | null;
  photoUrl?: string | null;
  likesCount?: number;
  commentsCount?: number;
  likedByMe?: boolean;
  createdAt: string;
};

function mapActivity(row: {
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
}): Activity {
  return {
    id: row.id,
    userId: row.userId,
    type: (row.type as Activity['type']) || 'OTHER',
    source: (row.source as Activity['source']) || 'MANUAL',
    status: (row.status as Activity['status']) || 'VALIDATED',
    startedAt: row.startedAt,
    endedAt: row.endedAt,
    durationSeconds: row.durationSeconds,
    distanceMeters: row.distanceMeters,
    description: row.description ?? '',
    photoUrl: row.photoUrl || undefined,
    xpAwarded: 0,
    pointsAwarded: 0,
    challengeIds: [],
    visibility: (row.visibility as Activity['visibility']) || 'FRIENDS',
    syncStatus: 'SYNCED',
    createdAt: row.createdAt,
  };
}

function mapFeedPostType(activityType?: string | null): Post['type'] {
  if (activityType === 'RUNNING') return 'RUNNING';
  if (activityType === 'CYCLING') return 'CYCLING';
  if (activityType === 'WALKING') return 'WALKING';
  if (activityType === 'STRENGTH') return 'CHECK_IN';
  return 'CHECK_IN';
}

function mapFeedPost(
  row: ApiFeedPost,
  pointsByActivityId: Map<string, number>,
  photoByActivityId: Map<string, string>,
): Post {
  const activityId = row.activityId ?? undefined;
  const photoUrl =
    row.photoUrl ||
    (activityId ? photoByActivityId.get(activityId) : undefined) ||
    undefined;

  return {
    id: row.id,
    userId: row.authorId,
    activityId,
    type: mapFeedPostType(row.activityType),
    displayName: row.displayName?.trim() || 'Atleta',
    username: row.username?.trim() || 'atleta',
    avatarUrl: row.avatarUrl || undefined,
    createdAt: row.createdAt,
    activityType: (row.activityType as ActivityType | undefined) || undefined,
    title: row.body?.trim() || 'Treino registrado',
    description: row.body,
    durationSeconds: row.durationSeconds ?? undefined,
    distanceMeters: row.distanceMeters ?? undefined,
    photoUrl,
    pointsAwarded: activityId ? pointsByActivityId.get(activityId) : undefined,
    likesCount: row.likesCount ?? 0,
    commentsCount: row.commentsCount ?? 0,
    likedByMe: Boolean(row.likedByMe),
  };
}

/** Carrega atividades e feed do Worker/D1 e recalcula estatísticas da semana. */
export async function syncRemoteSocialData(): Promise<void> {
  if (env.useMocks) return;

  const token = await secureTokens.getAccessToken();
  if (!token) return;

  const me = useAuthStore.getState().user;
  const previous = useAppStore.getState();
  const localPhotoByActivityId = new Map<string, string>();
  for (const activity of previous.activities) {
    if (activity.photoUrl) localPhotoByActivityId.set(activity.id, activity.photoUrl);
  }
  for (const post of previous.posts) {
    if (post.activityId && post.photoUrl) {
      localPhotoByActivityId.set(post.activityId, post.photoUrl);
    }
  }

  const [rawActivities, feed] = await Promise.all([
    activitiesApi.list(token),
    activitiesApi.feed(token) as Promise<ApiFeedPost[]>,
  ]);

  const mine = scoreActivities(
    rawActivities
      .map(mapActivity)
      .map((activity) => ({
        ...activity,
        photoUrl: activity.photoUrl || localPhotoByActivityId.get(activity.id),
      }))
      .filter((item) => !me || item.userId === me.id),
  );

  const pointsByActivityId = new Map(
    mine.map((activity) => [activity.id, activity.pointsAwarded ?? 0]),
  );
  const photoByActivityId = new Map(
    mine
      .filter((activity) => activity.photoUrl)
      .map((activity) => [activity.id, activity.photoUrl as string]),
  );
  for (const [id, url] of localPhotoByActivityId) {
    if (!photoByActivityId.has(id)) photoByActivityId.set(id, url);
  }

  const stats = deriveWeeklyStats(mine);
  const streak = deriveCurrentStreak(mine);
  const longestStreak = Math.max(
    me?.longestStreak ?? 0,
    deriveLongestStreak(mine),
    streak,
  );

  useAppStore.setState((state) => {
    const activeId = state.activeAccountId ?? me?.id ?? null;
    const previousPersonal = activeId
      ? state.personalByAccountId[activeId]
      : undefined;

    return {
      activities: mine,
      posts: feed.map((row) =>
        mapFeedPost(row, pointsByActivityId, photoByActivityId),
      ),
      stats,
      personalByAccountId: activeId
        ? {
            ...state.personalByAccountId,
            [activeId]: {
              stats,
              joinedChallengeIds:
                previousPersonal?.joinedChallengeIds ?? state.joinedChallengeIds,
              followingIds: previousPersonal?.followingIds ?? state.followingIds,
              blockedUserIds:
                previousPersonal?.blockedUserIds ?? state.blockedUserIds,
              reportedPostIds:
                previousPersonal?.reportedPostIds ?? state.reportedPostIds,
              notifications:
                previousPersonal?.notifications ?? state.notifications,
              unreadCount: previousPersonal?.unreadCount ?? state.unreadCount,
              challenges: previousPersonal?.challenges ?? state.challenges,
              leaderboard: previousPersonal?.leaderboard ?? state.leaderboard,
            },
          }
        : state.personalByAccountId,
      medalHistoryByUser: me
        ? {
            ...state.medalHistoryByUser,
            [me.id]: {
              startingWorkoutCount: 0,
              workouts: mine.map((activity) => ({
                id: activity.id,
                type: activity.type,
                startedAt: activity.startedAt,
                endedAt: activity.endedAt,
                durationSeconds: activity.durationSeconds,
                distanceMeters: activity.distanceMeters,
              })),
            },
          }
        : state.medalHistoryByUser,
    };
  });

  if (me) {
    useAuthStore.getState().updateUser({
      streak,
      longestStreak,
      totalWorkouts: mine.length,
    });
  }
}
