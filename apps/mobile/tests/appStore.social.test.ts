import { emptyUserStats, useAppStore } from '../src/stores/appStore';
import type { Activity, Challenge } from '../src/types/models';

const sampleActivity: Activity = {
  id: 'act-test-1',
  userId: 'user-test',
  type: 'RUNNING',
  source: 'MANUAL',
  status: 'VALIDATED',
  startedAt: '2026-03-10T07:00:00.000Z',
  endedAt: '2026-03-10T07:30:00.000Z',
  durationSeconds: 1800,
  distanceMeters: 5000,
  description: 'Corrida teste',
  xpAwarded: 30,
  pointsAwarded: 100,
  challengeIds: [],
  visibility: 'FRIENDS',
  syncStatus: 'SYNCED',
  createdAt: '2026-03-10T07:30:00.000Z',
};

const sampleChallenge: Challenge = {
  id: 'challenge-30',
  name: 'Projeto 30 dias',
  description: 'Teste',
  identity: 'THE_30',
  ownerId: 'user-test',
  startDate: '2026-03-01T00:00:00.000Z',
  endDate: '2026-03-30T23:59:59.000Z',
  timezone: 'America/Sao_Paulo',
  goalType: 'WORKOUTS',
  goalValue: 30,
  visibility: 'PRIVATE',
  status: 'ACTIVE',
  participantCount: 1,
  participantLimit: 20,
  allowedActivityTypes: ['RUNNING'],
  requirePhoto: false,
  modalityLabel: 'Corrida',
  currentUserProgress: 0,
  daysRemaining: 20,
  participantAvatars: [],
  isOfficial: false,
};

describe('appStore social/actions', () => {
  beforeEach(() => {
    useAppStore.getState().resetDemoData();
    useAppStore.setState({
      blockedUserIds: [],
      followingIds: [],
      activities: [sampleActivity],
      challenges: [sampleChallenge],
      stats: { ...emptyUserStats, weeklyPoints: 100, weeklyWorkouts: 1 },
      joinedChallengeIds: [],
    });
  });

  it('bloqueia e desbloqueia usuário', () => {
    useAppStore.getState().blockUser('user-lucas');
    expect(useAppStore.getState().blockedUserIds).toContain('user-lucas');
    useAppStore.getState().unblockUser('user-lucas');
    expect(useAppStore.getState().blockedUserIds).not.toContain('user-lucas');
  });

  it('remove atividade e recalcula pontos', () => {
    const before = useAppStore.getState();
    const activity = before.activities.find((item) => item.id === sampleActivity.id);
    expect(activity).toBeTruthy();
    const points = activity!.pointsAwarded ?? 0;
    const weeklyBefore = before.stats.weeklyPoints;

    useAppStore.getState().deleteActivity(activity!.id);

    const after = useAppStore.getState();
    expect(after.activities.find((item) => item.id === activity!.id)).toBeUndefined();
    expect(after.stats.weeklyPoints).toBe(Math.max(0, weeklyBefore - points));
  });

  it('entra em desafio por código', () => {
    const challenge = useAppStore.getState().joinChallengeByCode('THE30');
    expect(challenge?.id).toBe('challenge-30');
    expect(useAppStore.getState().joinedChallengeIds).toContain('challenge-30');
  });

  it('preserva a foto do treino no post do feed', () => {
    const photoUrl = 'data:image/jpeg;base64,/9j/4AAQ';
    const { activity } = useAppStore.getState().submitWorkout({
      type: 'STRENGTH',
      durationMinutes: 45,
      description: 'Musculação',
      photoUrl,
    });

    const state = useAppStore.getState();
    expect(activity.photoUrl).toBe(photoUrl);
    expect(state.posts[0]?.photoUrl).toBe(photoUrl);
    expect(state.activities[0]?.photoUrl).toBe(photoUrl);
  });
});
