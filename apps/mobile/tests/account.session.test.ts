import { emptyUserStats, useAppStore } from '../src/stores/appStore';
import { useAuthStore } from '../src/stores/authStore';

describe('enterAccountSession', () => {
  beforeEach(() => {
    useAppStore.setState({
      activeAccountId: null,
      personalByAccountId: {},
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
      medalHistoryByUser: {},
    });
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      localAccounts: [],
    });
  });

  it('inicia conta nova com sessão vazia', () => {
    const user = {
      id: 'user-nova',
      displayName: 'Nova Conta',
      username: 'nova',
      avatarUrl: undefined,
    };

    useAppStore.getState().enterAccountSession(user, 'local');

    expect(useAppStore.getState().stats).toEqual(emptyUserStats);
    expect(useAppStore.getState().notifications).toHaveLength(0);
    expect(useAppStore.getState().joinedChallengeIds).toHaveLength(0);
    expect(useAppStore.getState().activities).toHaveLength(0);
    expect(useAppStore.getState().posts).toHaveLength(0);
    expect(
      useAppStore.getState().leaderboard.some((item) => item.userId === user.id && item.isCurrentUser),
    ).toBe(true);
  });

  it('restaura dados pessoais salvos da mesma conta', () => {
    const user = {
      id: 'user-nova',
      displayName: 'Nova Conta',
      username: 'nova',
    };

    useAppStore.getState().enterAccountSession(user, 'local');
    useAppStore.setState({
      stats: { ...emptyUserStats, weeklyPoints: 120, weeklyWorkouts: 3 },
      followingIds: ['friend-1'],
    });
    useAppStore.getState().stashActiveAccount();

    useAppStore.getState().enterAccountSession(
      { id: 'other', displayName: 'Outro', username: 'outro' },
      'local',
    );
    useAppStore.getState().enterAccountSession(user, 'local');

    expect(useAppStore.getState().stats.weeklyPoints).toBe(120);
    expect(useAppStore.getState().followingIds).toEqual(['friend-1']);
  });
});
