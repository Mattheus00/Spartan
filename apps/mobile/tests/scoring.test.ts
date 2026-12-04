import {
  estimateActivityPoints,
  estimateActivityXp,
  formatDistance,
  formatDuration,
  formatPace,
} from '../src/utils/scoring';
import { applyPointsAndResort, sortLeaderboard } from '../src/utils/ranking';
import { getLevelFromXp, getXpProgress } from '../src/utils/levels';

describe('scoring', () => {
  it('estima pontos por minutos com teto diário', () => {
    expect(estimateActivityPoints(60 * 60, 'STRENGTH')).toBe(100);
    expect(estimateActivityPoints(30 * 60, 'RUNNING')).toBe(60);
    expect(estimateActivityPoints(5 * 60, 'RUNNING')).toBe(0);
  });

  it('respeita o restante do teto diário', () => {
    expect(estimateActivityPoints(60 * 60, 'STRENGTH', 80)).toBe(20);
  });

  it('estima XP por minuto', () => {
    expect(estimateActivityXp(45 * 60)).toBe(45);
  });

  it('formata duração, distância e pace', () => {
    expect(formatDuration(3900)).toBe('1:05:00');
    expect(formatDistance(5240)).toBe('5,24 km');
    expect(formatPace(5000, 1500)).toBe('5:00/km');
  });
});

describe('levels', () => {
  it('resolve nível Guerreiro a partir do XP', () => {
    const level = getLevelFromXp(2480);
    expect(level.name).toBe('Guerreiro');
    expect(level.level).toBe(3);
  });

  it('calcula progresso para o próximo nível', () => {
    const progress = getXpProgress(750);
    expect(progress.level.name).toBe('Soldado');
    expect(progress.progress).toBeGreaterThan(0);
  });
});

describe('ranking', () => {
  it('ordena por pontos e recalcula posições', () => {
    const sorted = sortLeaderboard([
      {
        userId: 'a',
        displayName: 'A',
        username: 'a',
        points: 100,
        completedActivities: 2,
        positionChange: 0,
        isCurrentUser: false,
      },
      {
        userId: 'b',
        displayName: 'B',
        username: 'b',
        points: 300,
        completedActivities: 4,
        positionChange: 0,
        isCurrentUser: true,
      },
    ]);

    expect(sorted[0].userId).toBe('b');
    expect(sorted[0].position).toBe(1);
    expect(sorted[1].position).toBe(2);
  });

  it('aplica pontos e atualiza variação de posição', () => {
    const initial = sortLeaderboard([
      {
        userId: 'a',
        displayName: 'A',
        username: 'a',
        points: 200,
        completedActivities: 2,
        positionChange: 0,
        isCurrentUser: false,
      },
      {
        userId: 'b',
        displayName: 'B',
        username: 'b',
        points: 150,
        completedActivities: 2,
        positionChange: 0,
        isCurrentUser: true,
      },
    ]);

    const next = applyPointsAndResort(initial, 'b', 100);
    expect(next[0].userId).toBe('b');
    expect(next[0].positionChange).toBe(1);
    expect(next[1].positionChange).toBe(-1);
  });
});
