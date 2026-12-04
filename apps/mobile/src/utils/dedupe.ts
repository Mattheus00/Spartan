import type { Activity } from '../types/models';

export type DedupeCandidate = Pick<
  Activity,
  | 'id'
  | 'type'
  | 'startedAt'
  | 'endedAt'
  | 'durationSeconds'
  | 'distanceMeters'
  | 'source'
>;

/**
 * Identifica possíveis duplicatas entre fontes (manual/Strava/Health).
 * Heurística de produto — o backend permanece autoridade final.
 */
export function findDuplicateActivity(
  incoming: DedupeCandidate,
  existing: DedupeCandidate[],
  windowSeconds = 90,
): DedupeCandidate | undefined {
  const start = new Date(incoming.startedAt).getTime();
  const end = new Date(incoming.endedAt).getTime();

  return existing.find((item) => {
    if (item.id === incoming.id) return true;
    if (item.type !== incoming.type) return false;

    const itemStart = new Date(item.startedAt).getTime();
    const itemEnd = new Date(item.endedAt).getTime();

    const overlap =
      Math.min(end, itemEnd) - Math.max(start, itemStart) > 0 ||
      Math.abs(itemStart - start) <= windowSeconds * 1000;

    if (!overlap) return false;

    const durationClose =
      Math.abs(item.durationSeconds - incoming.durationSeconds) <= 60;

    const distanceClose =
      incoming.distanceMeters == null ||
      item.distanceMeters == null ||
      Math.abs((item.distanceMeters ?? 0) - (incoming.distanceMeters ?? 0)) <= 150;

    return durationClose && distanceClose;
  });
}

export function dedupeActivities(activities: DedupeCandidate[]): DedupeCandidate[] {
  const result: DedupeCandidate[] = [];
  for (const activity of activities) {
    if (!findDuplicateActivity(activity, result)) {
      result.push(activity);
    }
  }
  return result;
}
