import { useAppStore } from '../src/stores/appStore';
import { CURRENT_USER_ID } from '../src/services/mocks/fixtures';

describe('appStore social/actions', () => {
  beforeEach(() => {
    useAppStore.getState().resetDemoData();
    useAppStore.setState({ blockedUserIds: [], followingIds: [] });
  });

  it('bloqueia e desbloqueia usuário', () => {
    useAppStore.getState().blockUser('user-lucas');
    expect(useAppStore.getState().blockedUserIds).toContain('user-lucas');
    useAppStore.getState().unblockUser('user-lucas');
    expect(useAppStore.getState().blockedUserIds).not.toContain('user-lucas');
  });

  it('remove atividade e recalcula pontos', () => {
    const before = useAppStore.getState();
    const activity = before.activities.find((item) => item.userId === CURRENT_USER_ID);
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
