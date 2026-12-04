import { useAppStore } from '../src/stores/appStore';
import { useAuthStore } from '../src/stores/authStore';
import { useOfflineStore } from '../src/stores/offlineStore';
import { mockActivities, mockChallenges, mockCurrentUserStats, mockLeaderboard, mockNotifications, mockPosts } from '../src/services/mocks/fixtures';
import { mockComments } from '../src/services/mocks/comments';

describe('histórico e sync offline', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: true,
      hasCompletedOnboarding: true,
      user: {
        id: 'user-test',
        email: 'test@spartan.app',
        displayName: 'Tester',
        username: 'tester',
        bio: '',
        level: 1,
        levelName: 'Recruta',
        xp: 0,
        xpToNextLevel: 499,
        streak: 0,
        longestStreak: 0,
        totalWorkouts: 0,
        friendsCount: 0,
        achievementsCount: 0,
        isPrivate: false,
        isPro: false,
        favoriteSports: [],
        createdAt: new Date().toISOString(),
      },
      localAccounts: [],
      isLoading: false,
      error: null,
    });

    useAppStore.setState({
      posts: mockPosts,
      challenges: mockChallenges,
      leaderboard: mockLeaderboard,
      medalHistoryByUser: {},
      notifications: mockNotifications,
      comments: mockComments,
      reportedPostIds: [],
      blockedUserIds: [],
      followingIds: [],
      joinedChallengeIds: [],
      stats: mockCurrentUserStats,
      activities: mockActivities,
      unreadCount: 0,
    });

    useOfflineStore.setState({
      isOnline: false,
      pending: [],
    });
  });

  it('mantém treino no histórico após commitWorkout', () => {
    const before = useAppStore.getState().activities.length;
    const result = useAppStore.getState().submitWorkout({
      type: 'RUNNING',
      durationMinutes: 30,
      description: 'Corrida persistente',
    });

    expect(useAppStore.getState().activities[0]?.id).toBe(result.activity.id);
    expect(useAppStore.getState().activities).toHaveLength(before + 1);
    expect(useAuthStore.getState().user?.totalWorkouts).toBe(1);
    expect(useAuthStore.getState().user?.xp).toBeGreaterThan(0);
  });

  it('syncAll grava treino offline no histórico', async () => {
    const before = useAppStore.getState().activities.length;
    useOfflineStore.getState().enqueueWorkout({
      type: 'STRENGTH',
      durationMinutes: 40,
      description: 'Treino da fila',
    });
    useOfflineStore.getState().setOnline(true);

    const sync = await useOfflineStore.getState().syncAll();
    expect(sync.synced).toBe(1);
    expect(useOfflineStore.getState().pending).toHaveLength(0);
    expect(useAppStore.getState().activities).toHaveLength(before + 1);
    expect(useAppStore.getState().activities[0]?.description).toBe('Treino da fila');
  });
});
