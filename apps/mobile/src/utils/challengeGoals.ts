import type { Challenge, ChallengeGoalType } from '../types/models';
import { parseDistanceMeters, parsePositiveDecimal } from './numberInput';

export const CHALLENGE_GOALS = {
  WORKOUTS: { label: 'Treinos', inputLabel: 'Meta (treinos)', unit: 'treinos' },
  POINTS: { label: 'Pontos', inputLabel: 'Meta (pontos)', unit: 'pontos' },
  DISTANCE: { label: 'Distância', inputLabel: 'Meta de distância (km)', unit: 'km' },
  DURATION: { label: 'Tempo', inputLabel: 'Meta de tempo (minutos)', unit: 'min' },
} satisfies Record<ChallengeGoalType, { label: string; inputLabel: string; unit: string }>;

export const CHALLENGE_VISIBILITY_LABEL = {
  PRIVATE: 'Privado por convite',
  PUBLIC: 'Público',
} satisfies Record<Challenge['visibility'], string>;

const goalNumber = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

export function parseChallengeGoal(type: ChallengeGoalType, value: string): number | undefined {
  if (type === 'DISTANCE') return parseDistanceMeters(value);

  const goal = parsePositiveDecimal(value);
  return Number.isSafeInteger(goal) ? goal : undefined;
}

function formatGoalNumber(type: ChallengeGoalType, value: number) {
  return goalNumber.format(type === 'DISTANCE' ? value / 1000 : value);
}

export function formatChallengeGoal(type: ChallengeGoalType, value: number): string {
  return `${formatGoalNumber(type, value)} ${CHALLENGE_GOALS[type].unit}`;
}

export function formatChallengeProgress(
  { goalType, currentUserProgress, goalValue }: Pick<Challenge, 'goalType' | 'currentUserProgress' | 'goalValue'>,
): string {
  return `${formatGoalNumber(goalType, currentUserProgress ?? 0)} de ${formatChallengeGoal(goalType, goalValue)}`;
}
