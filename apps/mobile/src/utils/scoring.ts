import type { ActivityType } from '../types/models';

/** Hipótese de produto: 2 pts/min, teto diário 100 pts-base. */
export const SCORING_POLICY = {
  pointsPerMinute: 2,
  dailyCap: 100,
  minDurationByType: {
    STRENGTH: 20 * 60,
    RUNNING: 10 * 60,
    WALKING: 15 * 60,
    CYCLING: 15 * 60,
    FUNCTIONAL: 20 * 60,
    SWIMMING: 15 * 60,
    OTHER: 15 * 60,
  } satisfies Record<ActivityType, number>,
  xpPerMinute: 1,
} as const;

export function estimateActivityPoints(
  durationSeconds: number,
  type: ActivityType,
  alreadyEarnedToday = 0,
): number {
  const minDuration = SCORING_POLICY.minDurationByType[type];
  if (durationSeconds < minDuration) {
    return 0;
  }

  const minutes = Math.floor(durationSeconds / 60);
  const raw = minutes * SCORING_POLICY.pointsPerMinute;
  const remainingCap = Math.max(0, SCORING_POLICY.dailyCap - alreadyEarnedToday);
  return Math.min(raw, remainingCap);
}

export function estimateActivityXp(durationSeconds: number): number {
  return Math.floor(durationSeconds / 60) * SCORING_POLICY.xpPerMinute;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatDistance(meters?: number): string | undefined {
  if (meters == null) return undefined;
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2).replace('.', ',')} km`;
}

export function formatPace(distanceMeters?: number, durationSeconds?: number): string | undefined {
  if (!distanceMeters || !durationSeconds || distanceMeters <= 0) return undefined;
  const paceSeconds = durationSeconds / (distanceMeters / 1000);
  const minutes = Math.floor(paceSeconds / 60);
  const seconds = Math.round(paceSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}/km`;
}
