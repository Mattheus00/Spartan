import { CURRENT_USER_ID, mockChallenges, mockUsers } from '../src/services/mocks/fixtures';
import { useAppStore } from '../src/stores/appStore';
import { useAuthStore } from '../src/stores/authStore';
import { useOfflineStore } from '../src/stores/offlineStore';
import { formatMedalProgress, getMedals, type MedalWorkout } from '../src/utils/achievements';

const athlete = { id: 'user-medals-test', totalWorkouts: 0 };

function workout(day: number, type: MedalWorkout['type'] = 'RUNNING', distanceMeters = 2000, hour = 10): MedalWorkout {
  return {
    id: [day, hour, type].join('-'),
    type,
    startedAt: new Date(2026, 10, day, hour).toISOString(),
    endedAt: new Date(2026, 10, day, hour, 30).toISOString(),
    durationSeconds: 1800,
    distanceMeters,
  };
}

it('preserves the legacy medals and lists 24 distinct goals', () => {
  const medals = getMedals(mockUsers[0], undefined, mockChallenges);
  expect(medals).toHaveLength(24);
  expect(new Set(medals.map((medal) => medal.code)).size).toBe(24);
  expect(medals.find((medal) => medal.code === 'FORGED')).toMatchObject({
    id: 'ach-3', unlocked: true, unlockedAt: '2026-02-20T10:00:00.000Z',
  });
});

it('counts consecutive days, modalities and the best run independently', () => {
  const lastWorkout = workout(3, 'RUNNING', 5200);
  const medals = getMedals(athlete, {
    startingWorkoutCount: 0,
    workouts: [workout(1), workout(1, 'CYCLING', 12_000, 15), workout(2, 'WALKING'), lastWorkout],
  }, []);
  expect(medals.find((medal) => medal.code === 'THREE_DAYS')).toMatchObject({
    unlocked: true, unlockedAt: lastWorkout.endedAt,
  });
  expect(medals.find((medal) => medal.code === 'MULTISPORT')?.unlocked).toBe(true);
  expect(medals.find((medal) => medal.code === 'FIRST_5K')?.unlockedAt).toBe(lastWorkout.endedAt);
  const tenK = medals.find((medal) => medal.code === 'FIRST_10K');
  expect(tenK?.unlocked).toBe(false);
  expect(tenK && formatMedalProgress(tenK)).toBe('5,2 de 10 km');
  expect(medals.find((medal) => medal.code === 'FIVE_WORKOUTS')?.progress).toBe(4);
});

it('records only synchronized offline workouts and keeps them in the original account', async () => {
  useAppStore.setState({ medalHistoryByUser: {} });
  useOfflineStore.setState({ isOnline: false, pending: [] });
  useAuthStore.setState({ user: { ...mockUsers[0], ...athlete, totalWorkouts: 4 } });
  const item = useOfflineStore.getState().enqueueWorkout({
    type: 'RUNNING', durationMinutes: 30, distanceMeters: 5200,
  });
  expect(useAppStore.getState().medalHistoryByUser[athlete.id]).toBeUndefined();

  useOfflineStore.setState({ isOnline: true });
  useAuthStore.setState({ user: mockUsers[0] });
  await Promise.all([useOfflineStore.getState().syncAll(), useOfflineStore.getState().syncAll()]);

  const records = useAppStore.getState().medalHistoryByUser;
  expect(records[athlete.id].startingWorkoutCount).toBe(4);
  expect(records[athlete.id].workouts.map((entry) => entry.id)).toEqual([item.localId]);
  expect(records[CURRENT_USER_ID]).toBeUndefined();
  const medals = getMedals(athlete, records[athlete.id], []);
  expect(medals.find((medal) => medal.code === 'FIVE_WORKOUTS')?.unlocked).toBe(true);
});
