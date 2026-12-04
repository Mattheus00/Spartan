import type { LevelName } from '../types/models';

export type LevelDefinition = {
  level: number;
  name: LevelName;
  minXp: number;
  maxXp: number | null;
};

export const LEVELS: LevelDefinition[] = [
  { level: 1, name: 'Recruta', minXp: 0, maxXp: 499 },
  { level: 2, name: 'Soldado', minXp: 500, maxXp: 1499 },
  { level: 3, name: 'Guerreiro', minXp: 1500, maxXp: 3499 },
  { level: 4, name: 'Hoplita', minXp: 3500, maxXp: 6999 },
  { level: 5, name: 'Elite', minXp: 7000, maxXp: 14999 },
  { level: 6, name: 'Lenda', minXp: 15000, maxXp: null },
];

export function getLevelFromXp(xp: number): LevelDefinition {
  const found = [...LEVELS].reverse().find((item) => xp >= item.minXp);
  return found ?? LEVELS[0];
}

export function getXpProgress(xp: number): {
  level: LevelDefinition;
  current: number;
  target: number;
  progress: number;
} {
  const level = getLevelFromXp(xp);
  if (level.maxXp === null) {
    return { level, current: xp - level.minXp, target: 1, progress: 1 };
  }
  const current = xp - level.minXp;
  const target = level.maxXp - level.minXp + 1;
  return {
    level,
    current,
    target,
    progress: Math.min(1, current / target),
  };
}
