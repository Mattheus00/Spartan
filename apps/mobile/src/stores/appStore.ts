import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../theme';
import {
  mockActivities,
  mockChallenges,
  mockCurrentUserStats,
  mockLeaderboard,
  mockNotifications,
  mockPosts,
  CURRENT_USER_ID,
} from '../services/mocks/fixtures';
import { mockComments } from '../services/mocks/comments';
import { STORAGE_KEYS } from '../services/storage/keys';
import type {
  Activity,
  ActivityType,
  Challenge,
  Comment,
  LeaderboardEntry,
  NotificationItem,
  Post,
  UserStats,
  Visibility,
} from '../types/models';
import { ACTIVITY_META } from '../constants/activity';
import { applyPointsAndResort } from '../utils/ranking';
import { estimateActivityPoints, estimateActivityXp } from '../utils/scoring';
import { getLevelFromXp, getXpProgress } from '../utils/levels';
import type { MedalHistory, MedalWorkout } from '../utils/achievements';
import { useAuthStore } from './authStore';

type MedalHistoryByUser = Record<string, MedalHistory>;

function appendMedalWorkout(
  records: MedalHistoryByUser,
  userId: string,
  { id, type, startedAt, endedAt, durationSeconds, distanceMeters }: MedalWorkout,
  startingWorkoutCount: number,
): MedalHistoryByUser {
  const record = records[userId];
  const workouts = record?.workouts ?? [];
  if (workouts.some((workout) => workout.id === id)) return records;
  return {
    ...records,
    [userId]: {
      startingWorkoutCount: record?.startingWorkoutCount ?? startingWorkoutCount,
      workouts: [...workouts, { id, type, startedAt, endedAt, durationSeconds, distanceMeters }],
    },
  };
}

type AppState = {
  themePreference: ThemeMode;
  posts: Post[];
  challenges: Challenge[];
  leaderboard: LeaderboardEntry[];
  medalHistoryByUser: MedalHistoryByUser;
  notifications: NotificationItem[];
  comments: Comment[];
  reportedPostIds: string[];
  blockedUserIds: string[];
  followingIds: string[];
  joinedChallengeIds: string[];
  dailyReminderEnabled: boolean;
  dailyReminderHour: number;
  stats: UserStats;
  activities: Activity[];
  unreadCount: number;
  setThemePreference: (mode: ThemeMode) => void;
  setDailyReminder: (enabled: boolean, hour?: number) => void;
  toggleLike: (postId: string) => void;
  markAllNotificationsRead: () => void;
  addComment: (
    postId: string,
    text: string,
    author: { userId: string; displayName: string; avatarUrl?: string },
  ) => void;
  deleteComment: (commentId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  toggleFollow: (userId: string) => void;
  joinChallenge: (challengeId: string) => void;
  leaveChallenge: (challengeId: string) => void;
  joinChallengeByCode: (code: string) => Challenge | null;
  updateActivity: (
    activityId: string,
    patch: Partial<Pick<Activity, 'description' | 'visibility' | 'status'>>,
  ) => void;
  deleteActivity: (activityId: string) => void;
  recordMedalWorkout: (
    userId: string,
    workout: MedalWorkout,
    startingWorkoutCount?: number,
  ) => void;
  submitWorkout: (input: {
    type: ActivityType;
    durationMinutes: number;
    distanceMeters?: number;
    description?: string;
    photoUrl?: string;
    challengeId?: string;
  }) => {
    points: number;
    xp: number;
    activity: Activity;
  };
  resetDemoData: () => void;
};

const INITIAL_FOLLOWING = ['user-lucas', 'user-ana', 'user-bruno', 'user-camila'];
const INITIAL_JOINED = mockChallenges
  .filter((c) => c.status === 'ACTIVE')
  .slice(0, 3)
  .map((c) => c.id);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      themePreference: 'dark',
      posts: mockPosts,
      challenges: mockChallenges,
      leaderboard: mockLeaderboard,
      medalHistoryByUser: {},
      notifications: mockNotifications,
      comments: mockComments,
      reportedPostIds: [],
      blockedUserIds: [],
      followingIds: INITIAL_FOLLOWING,
      joinedChallengeIds: INITIAL_JOINED,
      dailyReminderEnabled: false,
      dailyReminderHour: 7,
      stats: mockCurrentUserStats,
      activities: mockActivities,
      unreadCount: mockNotifications.filter((n) => !n.read).length,

      setThemePreference: (mode) => set({ themePreference: mode }),

      setDailyReminder: (enabled, hour) =>
        set((state) => ({
          dailyReminderEnabled: enabled,
          dailyReminderHour: hour ?? state.dailyReminderHour,
        })),

      toggleLike: (postId) => {
        set((state) => ({
          posts: state.posts.map((post) => {
            if (post.id !== postId) return post;
            const likedByMe = !post.likedByMe;
            return {
              ...post,
              likedByMe,
              likesCount: likedByMe
                ? post.likesCount + 1
                : Math.max(0, post.likesCount - 1),
            };
          }),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((item) => ({
            ...item,
            read: true,
          })),
          unreadCount: 0,
        }));
      },

      addComment: (postId, text, author) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        const comment: Comment = {
          id: `comment-${Date.now()}`,
          postId,
          userId: author.userId,
          displayName: author.displayName,
          avatarUrl: author.avatarUrl,
          text: trimmed,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          comments: [...state.comments, comment],
          posts: state.posts.map((post) =>
            post.id === postId
              ? { ...post, commentsCount: post.commentsCount + 1 }
              : post,
          ),
        }));
      },

      deleteComment: (commentId) => {
        const target = get().comments.find((item) => item.id === commentId);
        if (!target) return;

        set((state) => ({
          comments: state.comments.filter((item) => item.id !== commentId),
          posts: state.posts.map((post) =>
            post.id === target.postId
              ? {
                  ...post,
                  commentsCount: Math.max(0, post.commentsCount - 1),
                }
              : post,
          ),
        }));
      },

      reportPost: (postId, _reason) => {
        set((state) => ({
          reportedPostIds: state.reportedPostIds.includes(postId)
            ? state.reportedPostIds
            : [...state.reportedPostIds, postId],
        }));
      },

      blockUser: (userId) => {
        set((state) => ({
          blockedUserIds: state.blockedUserIds.includes(userId)
            ? state.blockedUserIds
            : [...state.blockedUserIds, userId],
          followingIds: state.followingIds.filter((id) => id !== userId),
        }));
      },

      unblockUser: (userId) => {
        set((state) => ({
          blockedUserIds: state.blockedUserIds.filter((id) => id !== userId),
        }));
      },

      toggleFollow: (userId) => {
        set((state) => {
          const following = state.followingIds.includes(userId);
          return {
            followingIds: following
              ? state.followingIds.filter((id) => id !== userId)
              : [...state.followingIds, userId],
          };
        });
      },

      joinChallenge: (challengeId) => {
        set((state) => {
          if (state.joinedChallengeIds.includes(challengeId)) return state;
          return {
            joinedChallengeIds: [...state.joinedChallengeIds, challengeId],
            challenges: state.challenges.map((challenge) =>
              challenge.id === challengeId
                ? {
                    ...challenge,
                    participantCount: challenge.participantCount + 1,
                    currentUserProgress: challenge.currentUserProgress ?? 0,
                    currentUserPosition:
                      challenge.currentUserPosition ??
                      challenge.participantCount + 1,
                  }
                : challenge,
            ),
          };
        });
      },

      leaveChallenge: (challengeId) => {
        set((state) => ({
          joinedChallengeIds: state.joinedChallengeIds.filter(
            (id) => id !== challengeId,
          ),
          challenges: state.challenges.map((challenge) =>
            challenge.id === challengeId
              ? {
                  ...challenge,
                  participantCount: Math.max(1, challenge.participantCount - 1),
                  currentUserProgress: undefined,
                  currentUserPosition: undefined,
                }
              : challenge,
          ),
        }));
      },

      joinChallengeByCode: (code) => {
        const normalized = code.trim().toUpperCase();
        if (!normalized) return null;
        const challenge =
          get().challenges.find(
            (item) =>
              item.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) ===
                normalized ||
              item.id.toUpperCase().includes(normalized) ||
              item.identity.replace(/_/g, '').toUpperCase().slice(0, 6) ===
                normalized,
          ) ?? null;
        if (!challenge) return null;
        get().joinChallenge(challenge.id);
        return challenge;
      },

      updateActivity: (activityId, patch) => {
        set((state) => ({
          activities: state.activities.map((activity) =>
            activity.id === activityId ? { ...activity, ...patch } : activity,
          ),
          posts: state.posts.map((post) =>
            post.activityId === activityId
              ? {
                  ...post,
                  description: patch.description ?? post.description,
                  title: patch.description ?? post.title,
                }
              : post,
          ),
        }));
      },

      deleteActivity: (activityId) => {
        const activity = get().activities.find((item) => item.id === activityId);
        if (!activity) return;

        const points = activity.pointsAwarded ?? 0;
        const minutes = Math.round(activity.durationSeconds / 60);

        set((state) => {
          const leaderboard =
            activity.userId === CURRENT_USER_ID && points
              ? applyPointsAndResort(state.leaderboard, CURRENT_USER_ID, -points, -1)
              : state.leaderboard;

          return {
            activities: state.activities.filter((item) => item.id !== activityId),
            posts: state.posts.filter((post) => post.activityId !== activityId),
            leaderboard,
            stats: {
              ...state.stats,
              weeklyPoints: Math.max(0, state.stats.weeklyPoints - points),
              weeklyWorkouts: Math.max(0, state.stats.weeklyWorkouts - 1),
              weeklyMinutes: Math.max(0, state.stats.weeklyMinutes - minutes),
            },
          };
        });
      },

      recordMedalWorkout: (userId, workout, startingWorkoutCount) => {
        const user = useAuthStore.getState().user;
        const baseline =
          startingWorkoutCount ??
          (user?.id === userId ? user.totalWorkouts : 0);
        set((state) => ({
          medalHistoryByUser: appendMedalWorkout(
            state.medalHistoryByUser,
            userId,
            workout,
            baseline,
          ),
        }));
      },

      submitWorkout: ({
        type,
        durationMinutes,
        distanceMeters,
        description,
        photoUrl,
        challengeId = 'challenge-30',
      }) => {
        const durationSeconds = durationMinutes * 60;
        const points = estimateActivityPoints(durationSeconds, type);
        const xp = estimateActivityXp(durationSeconds);
        const now = new Date();
        const started = new Date(now.getTime() - durationSeconds * 1000);
        const medalOwner = useAuthStore.getState().user;

        const activityLabel = ACTIVITY_META[type].label;
        const caption =
          description && description.trim() && description.trim() !== activityLabel
            ? description.trim()
            : undefined;

        const activity: Activity = {
          id: `act-local-${now.getTime()}`,
          userId: CURRENT_USER_ID,
          type,
          source: 'MANUAL',
          status: 'VALIDATED',
          startedAt: started.toISOString(),
          endedAt: now.toISOString(),
          durationSeconds,
          distanceMeters,
          photoUrl,
          description: caption ?? activityLabel,
          xpAwarded: xp,
          pointsAwarded: points,
          challengeIds: [challengeId],
          visibility: 'FRIENDS',
          syncStatus: 'SYNCED',
          createdAt: now.toISOString(),
        };

        const post: Post = {
          id: `post-local-${now.getTime()}`,
          userId: CURRENT_USER_ID,
          activityId: activity.id,
          type:
            type === 'STRENGTH'
              ? 'CHECK_IN'
              : type === 'RUNNING'
                ? 'RUNNING'
                : type === 'CYCLING'
                  ? 'CYCLING'
                  : 'WALKING',
          displayName: medalOwner?.displayName ?? 'Matheus Silva',
          username: medalOwner?.username ?? 'matheus',
          avatarUrl: medalOwner?.avatarUrl,
          createdAt: now.toISOString(),
          activityType: type,
          title: activityLabel,
          durationSeconds,
          distanceMeters,
          photoUrl,
          pointsAwarded: points,
          challengeName: 'Projeto 30 dias',
          likesCount: 0,
          commentsCount: 0,
          likedByMe: false,
          description: caption,
        };

        set((state) => {
          const leaderboard = applyPointsAndResort(
            state.leaderboard,
            CURRENT_USER_ID,
            points,
          );
          const myEntry = leaderboard.find((e) => e.isCurrentUser);
          const challenges = state.challenges.map((challenge) => {
            if (challenge.id !== challengeId || challenge.status !== 'ACTIVE') {
              return challenge;
            }
            return {
              ...challenge,
              currentUserProgress: (challenge.currentUserProgress ?? 0) + 1,
              currentUserPosition:
                myEntry?.position ?? challenge.currentUserPosition,
            };
          });

          const activeDays = [...state.stats.activeDaysThisWeek];
          const dayIndex = (now.getDay() + 6) % 7;
          activeDays[dayIndex] = true;

          return {
            activities: [activity, ...state.activities],
            medalHistoryByUser: appendMedalWorkout(
              state.medalHistoryByUser,
              medalOwner?.id ?? CURRENT_USER_ID,
              activity,
              medalOwner?.totalWorkouts ?? 0,
            ),
            posts: [post, ...state.posts],
            leaderboard,
            challenges,
            stats: {
              ...state.stats,
              weeklyPoints: state.stats.weeklyPoints + points,
              weeklyWorkouts: state.stats.weeklyWorkouts + 1,
              weeklyMinutes: state.stats.weeklyMinutes + durationMinutes,
              activeDaysThisWeek: activeDays,
            },
          };
        });

        return { points, xp, activity };
      },

      resetDemoData: () => {
        set({
          posts: mockPosts,
          challenges: mockChallenges,
          leaderboard: mockLeaderboard,
          notifications: mockNotifications,
          comments: mockComments,
          reportedPostIds: [],
          blockedUserIds: [],
          followingIds: INITIAL_FOLLOWING,
          joinedChallengeIds: INITIAL_JOINED,
          stats: mockCurrentUserStats,
          activities: mockActivities,
          unreadCount: mockNotifications.filter((n) => !n.read).length,
        });
      },
    }),
    {
      name: STORAGE_KEYS.theme,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        themePreference: state.themePreference,
        medalHistoryByUser: state.medalHistoryByUser,
        blockedUserIds: state.blockedUserIds,
        followingIds: state.followingIds,
        joinedChallengeIds: state.joinedChallengeIds,
        dailyReminderEnabled: state.dailyReminderEnabled,
        dailyReminderHour: state.dailyReminderHour,
      }),
    },
  ),
);

export function applyXpToUser(currentXp: number, gained: number) {
  const nextXp = currentXp + gained;
  const progress = getXpProgress(nextXp);
  const level = getLevelFromXp(nextXp);
  return {
    xp: nextXp,
    level: level.level,
    levelName: level.name,
    xpToNextLevel:
      level.maxXp === null ? 0 : Math.max(0, level.maxXp - nextXp + 1),
    progress: progress.progress,
  };
}

export type { Visibility };
