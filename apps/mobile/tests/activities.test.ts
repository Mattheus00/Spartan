import {
  filterActivities,
  summarizeActivities,
} from '../src/utils/activities';
import type { Activity } from '../src/types/models';

const base: Activity = {
  id: 'a1',
  userId: 'user-matheus',
  type: 'RUNNING',
  source: 'MANUAL',
  status: 'VALIDATED',
  startedAt: '2026-03-10T08:00:00.000Z',
  endedAt: '2026-03-10T08:30:00.000Z',
  durationSeconds: 1800,
  distanceMeters: 5000,
  description: 'Corrida leve',
  pointsAwarded: 60,
  challengeIds: [],
  visibility: 'FRIENDS',
  syncStatus: 'SYNCED',
  createdAt: '2026-03-10T08:30:00.000Z',
};

describe('activities helpers', () => {
  it('filtra por usuário, esporte e busca', () => {
    const list = [
      base,
      {
        ...base,
        id: 'a2',
        userId: 'user-lucas',
        type: 'STRENGTH' as const,
        description: 'Pernas',
      },
      {
        ...base,
        id: 'a3',
        type: 'CYCLING' as const,
        description: 'Pedal',
        startedAt: '2026-01-01T08:00:00.000Z',
      },
    ];

    const filtered = filterActivities(list, {
      userId: 'user-matheus',
      type: 'RUNNING',
      query: 'corrida',
      period: 'all',
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('a1');
  });

  it('resume métricas', () => {
    const summary = summarizeActivities([
      base,
      { ...base, id: 'a2', durationSeconds: 600, pointsAwarded: 20, distanceMeters: 1000 },
    ]);
    expect(summary.count).toBe(2);
    expect(summary.minutes).toBe(40);
    expect(summary.points).toBe(80);
    expect(summary.distanceMeters).toBe(6000);
  });
});
