import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../theme';
import { STORAGE_KEYS } from '../services/storage/keys';
import type {
  Activity,
  ActivityType,
  Challenge,
  Comment,
  LeaderboardEntry,
  NotificationItem,
  Post,
  User,
  UserStats,
  Visibility,
} from '../types/models';
import { applyPointsAndResort } from '../utils/ranking';
import { estimateActivityPoints, estimateActivityXp } from '../utils/scoring';
import { getLevelFromXp, getXpProgress } from '../utils/levels';
import type { MedalHistory, MedalWorkout } from '../utils/achievements';
import { useAuthStore } from './authStore';

type MedalHistoryByUser = Record<string, MedalHistory>;

export const emptyUserStats: UserStats = {
  weeklyPoints: 0,
  weeklyWorkouts: 0,
  weeklyMinutes: 0,
  monthlyDistanceMeters: 0,
  activeDaysThisWeek: [false, false, false, false, false, false, false],
};

type PersonalSlice = {
  stats: UserStats;
  joinedChallengeIds: string[];
  followingIds: string[];
  blockedUserIds: string[];
  reportedPostIds: string[];
  notifications: NotificationItem[];
  unreadCount: number;
  challenges: Challenge[];
  leaderboard: LeaderboardEntry[];
};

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
  activeAccountId: string | null;
  personalByAccountId: Record<string, PersonalSlice>;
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
  commitWorkout: (
    activity: Activity,
    options?: { startingWorkoutCount?: number },
  ) => {
    points: number;
    xp: number;
    activity: Activity;
    alreadyCommitted: boolean;
  };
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
  stashActiveAccount: () => void;
  enterAccountSession: (
    user: Pick<User, 'id' | 'displayName' | 'username' | 'avatarUrl'>,
    mode: 'demo' | 'local',
  ) => void;
};

const EMPTY_FOLLOWING: string[] = [];
const EMPTY_JOINED: string[] = [];

function capturePersonal(state: {
  stats: UserStats;
  joinedChallengeIds: string[];
  followingIds: string[];
  blockedUserIds: string[];
  reportedPostIds: string[];
  notifications: NotificationItem[];
  unreadCount: number;
  challenges: Challenge[];
  leaderboard: LeaderboardEntry[];
}): PersonalSlice {
  return {
    stats: state.stats,
    joinedChallengeIds: state.joinedChallengeIds,
    followingIds: state.followingIds,
    blockedUserIds: state.blockedUserIds,
    reportedPostIds: state.reportedPostIds,
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    challenges: state.challenges,
    leaderboard: state.leaderboard,
  };
}

function leaderboardForUser(
  base: LeaderboardEntry[],
  user: Pick<User, 'id' | 'displayName' | 'username' | 'avatarUrl'>,
): LeaderboardEntry[] {
  const withoutFlags = base
    .filter((entry) => entry.userId !== user.id)
    .map((entry) => ({ ...entry, isCurrentUser: false }));
  const existing = base.find((entry) => entry.userId === user.id);
  const mine: Omit<LeaderboardEntry, 'position'> = existing
    ? {
        userId: user.id,
        displayName: user.displayName,
        username: user.username,
        avatarUrl: user.avatarUrl,
        points: existing.points,
        completedActivities: existing.completedActivities,
        positionChange: 0,
        isCurrentUser: true,
      }
    : {
        userId: user.id,
        displayName: user.displayName,
        username: user.username,
        avatarUrl: user.avatarUrl,
        points: 0,
        completedActivities: 0,
        positionChange: 0,
        isCurrentUser: true,
      };
  return applyPointsAndResort(
    [...withoutFlags, { ...mine, position: withoutFlags.length + 1 }],
    user.id,
    0,
    0,
  );
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      themePreference: 'dark',
      activeAccountId: null,
      personalByAccountId: {},
      posts: [],
      challenges: [],
      leaderboard: [],
      medalHistoryByUser: {},
      notifications: [],
      comments: [],
      reportedPostIds: [],
      blockedUserIds: [],
      followingIds: EMPTY_FOLLOWING,
      joinedChallengeIds: EMPTY_JOINED,
      dailyReminderEnabled: false,
      dailyReminderHour: 7,
      stats: emptyUserStats,
      activities: [],
      unreadCount: 0,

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
          const leaderboard = points
            ? applyPointsAndResort(state.leaderboard, activity.userId, -points, -1)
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

      commitWorkout: (incoming, options) => {
        const existing = get().activities.find((item) => item.id === incoming.id);
        if (existing) {
          return {
            points: existing.pointsAwarded ?? 0,
            xp: existing.xpAwarded ?? 0,
            activity: existing,
            alreadyCommitted: true,
          };
        }

        const authUser = useAuthStore.getState().user;
        const userId = incoming.userId || authUser?.id || 'local';
        const points = incoming.pointsAwarded ?? 0;
        const xp = incoming.xpAwarded ?? 0;
        const durationMinutes = Math.max(1, Math.round(incoming.durationSeconds / 60));
        const challengeId = incoming.challengeIds[0] ?? 'challenge-30';
        const endedAt = new Date(incoming.endedAt);
        const medalBaseline =
          options?.startingWorkoutCount ??
          (authUser?.id === userId ? authUser.totalWorkouts : 0);

        const activity: Activity = {
          ...incoming,
          userId,
          pointsAwarded: points,
          xpAwarded: xp,
          status: 'VALIDATED',
          syncStatus: 'SYNCED',
        };

        const post: Post = {
          id: `post-${activity.id}`,
          userId,
          activityId: activity.id,
          type:
            activity.type === 'STRENGTH'
              ? 'CHECK_IN'
              : activity.type === 'RUNNING'
                ? 'RUNNING'
                : activity.type === 'CYCLING'
                  ? 'CYCLING'
                  : 'WALKING',
          displayName: authUser?.displayName ?? 'Atleta Spartan',
          username: authUser?.username ?? 'atleta',
          avatarUrl: authUser?.avatarUrl,
          createdAt: activity.createdAt,
          activityType: activity.type,
          title: activity.description || 'Treino registrado',
          durationSeconds: activity.durationSeconds,
          distanceMeters: activity.distanceMeters,
          photoUrl: activity.photoUrl,
          pointsAwarded: points,
          challengeName: 'Projeto 30 dias',
          likesCount: 0,
          commentsCount: 0,
          likedByMe: false,
          description: activity.description,
        };

        set((state) => {
          const leaderboard = applyPointsAndResort(state.leaderboard, userId, points);
          const myEntry = leaderboard.find(
            (entry) => entry.userId === userId || entry.isCurrentUser,
          );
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
          const dayIndex = (endedAt.getDay() + 6) % 7;
          activeDays[dayIndex] = true;

          return {
            activities: [activity, ...state.activities],
            medalHistoryByUser: appendMedalWorkout(
              state.medalHistoryByUser,
              userId,
              activity,
              medalBaseline,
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

        if (authUser && authUser.id === userId) {
          const next = applyXpToUser(authUser.xp, xp);
          useAuthStore.getState().updateUser({
            xp: next.xp,
            level: next.level,
            levelName: next.levelName,
            xpToNextLevel: next.xpToNextLevel,
            totalWorkouts: authUser.totalWorkouts + 1,
          });
        }

        return { points, xp, activity, alreadyCommitted: false };
      },

      submitWorkout: ({
        type,
        durationMinutes,
        distanceMeters,
        description,
        photoUrl,
        challengeId,
      }) => {
        const durationSeconds = durationMinutes * 60;
        const points = estimateActivityPoints(durationSeconds, type);
        const xp = estimateActivityXp(durationSeconds);
        const now = new Date();
        const started = new Date(now.getTime() - durationSeconds * 1000);
        const authUser = useAuthStore.getState().user;

        const activity: Activity = {
          id: `act-local-${now.getTime()}`,
          userId: authUser?.id ?? 'local',
          type,
          source: 'MANUAL',
          status: 'VALIDATED',
          startedAt: started.toISOString(),
          endedAt: now.toISOString(),
          durationSeconds,
          distanceMeters,
          photoUrl,
          description,
          xpAwarded: xp,
          pointsAwarded: points,
          challengeIds: challengeId ? [challengeId] : [],
          visibility: 'FRIENDS',
          syncStatus: 'SYNCED',
          createdAt: now.toISOString(),
        };

        const result = get().commitWorkout(activity);
        return {
          points: result.points,
          xp: result.xp,
          activity: result.activity,
        };
      },

      resetDemoData: () => {
        set({
          posts: [],
          challenges: [],
          leaderboard: [],
          notifications: [],
          comments: [],
          reportedPostIds: [],
          blockedUserIds: [],
          followingIds: [],
          joinedChallengeIds: [],
          stats: emptyUserStats,
          activities: [],
          unreadCount: 0,
          activeAccountId: null,
          personalByAccountId: {},
          medalHistoryByUser: {},
        });
      },

      stashActiveAccount: () => {
        const state = get();
        if (!state.activeAccountId) return;
        set({
          personalByAccountId: {
            ...state.personalByAccountId,
            [state.activeAccountId]: capturePersonal(state),
          },
          activeAccountId: null,
        });
      },

      enterAccountSession: (user, _mode) => {
        const state = get();
        const personalByAccountId = { ...state.personalByAccountId };
        if (state.activeAccountId) {
          personalByAccountId[state.activeAccountId] = capturePersonal(state);
        }

        const saved = personalByAccountId[user.id];
        if (saved) {
          set({
            personalByAccountId,
            activeAccountId: user.id,
            stats: saved.stats,
            joinedChallengeIds: saved.joinedChallengeIds,
            followingIds: saved.followingIds,
            blockedUserIds: saved.blockedUserIds,
            reportedPostIds: saved.reportedPostIds,
            notifications: saved.notifications,
            unreadCount: saved.unreadCount,
            challenges: saved.challenges,
            leaderboard: leaderboardForUser(saved.leaderboard, user),
            posts: state.posts,
            comments: state.comments,
            activities: state.activities.filter(
              (activity) => activity.userId === user.id,
            ),
          });
          return;
        }

        set({
          personalByAccountId,
          activeAccountId: user.id,
          stats: emptyUserStats,
          joinedChallengeIds: [],
          followingIds: [],
          blockedUserIds: [],
          reportedPostIds: [],
          notifications: [],
          unreadCount: 0,
          challenges: [],
          leaderboard: leaderboardForUser([], user),
          posts: [],
          comments: [],
          activities: [],
        });
      },
    }),
    {
      name: STORAGE_KEYS.theme,
      version: 4,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persisted) => {
        const state = (persisted ?? {}) as Partial<AppState>;
        // v4: descarta seeds mockados persistidos (Matheus, feed demo, etc.)
        return {
          themePreference: state.themePreference ?? 'dark',
          activeAccountId: state.activeAccountId ?? null,
          personalByAccountId: {},
          medalHistoryByUser: state.medalHistoryByUser ?? {},
          blockedUserIds: [],
          followingIds: [],
          joinedChallengeIds: [],
          dailyReminderEnabled: state.dailyReminderEnabled ?? false,
          dailyReminderHour: state.dailyReminderHour ?? 7,
          activities: [],
          posts: [],
          stats: emptyUserStats,
          leaderboard: [],
          challenges: [],
          comments: [],
          notifications: [],
          unreadCount: 0,
        };
      },
      partialize: (state) => ({
        themePreference: state.themePreference,
        activeAccountId: state.activeAccountId,
        personalByAccountId: state.personalByAccountId,
        medalHistoryByUser: state.medalHistoryByUser,
        blockedUserIds: state.blockedUserIds,
        followingIds: state.followingIds,
        joinedChallengeIds: state.joinedChallengeIds,
        dailyReminderEnabled: state.dailyReminderEnabled,
        dailyReminderHour: state.dailyReminderHour,
        activities: state.activities,
        posts: state.posts,
        stats: state.stats,
        leaderboard: state.leaderboard,
        challenges: state.challenges,
        comments: state.comments,
        notifications: state.notifications,
        unreadCount: state.unreadCount,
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
