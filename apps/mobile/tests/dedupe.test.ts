import { dedupeActivities, findDuplicateActivity } from '../src/utils/dedupe';

const base = {
  id: 'a1',
  type: 'RUNNING' as const,
  startedAt: '2026-03-11T07:00:00.000Z',
  endedAt: '2026-03-11T07:30:00.000Z',
  durationSeconds: 1800,
  distanceMeters: 5000,
  source: 'MANUAL' as const,
};

describe('dedupe activities', () => {
  it('detecta duplicata por sobreposição temporal e métricas próximas', () => {
    const incoming = {
      ...base,
      id: 'a2',
      source: 'STRAVA' as const,
      startedAt: '2026-03-11T07:00:30.000Z',
      endedAt: '2026-03-11T07:30:20.000Z',
      durationSeconds: 1790,
      distanceMeters: 5050,
    };

    const match = findDuplicateActivity(incoming, [base]);
    expect(match?.id).toBe('a1');
  });

  it('não marca atividades distantes como duplicatas', () => {
    const incoming = {
      ...base,
      id: 'a3',
      startedAt: '2026-03-11T10:00:00.000Z',
      endedAt: '2026-03-11T10:30:00.000Z',
    };

    expect(findDuplicateActivity(incoming, [base])).toBeUndefined();
  });

  it('remove duplicatas de uma lista', () => {
    const list = dedupeActivities([
      base,
      {
        ...base,
        id: 'a2',
        source: 'STRAVA',
        startedAt: '2026-03-11T07:00:20.000Z',
      },
    ]);
    expect(list).toHaveLength(1);
  });
});
