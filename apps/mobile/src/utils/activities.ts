import type { Activity, ActivityType } from '../types/models';

export type ActivityPeriod = 'week' | 'month' | 'all';

export function filterActivities(
  activities: Activity[],
  options: {
    userId?: string;
    type?: ActivityType | 'ALL';
    period?: ActivityPeriod;
    query?: string;
    now?: Date;
  },
): Activity[] {
  const now = options.now ?? new Date();
  const query = options.query?.trim().toLowerCase() ?? '';

  return activities
    .filter((activity) => {
      if (options.userId && activity.userId !== options.userId) return false;
      if (options.type && options.type !== 'ALL' && activity.type !== options.type) {
        return false;
      }

      if (options.period && options.period !== 'all') {
        const started = new Date(activity.startedAt).getTime();
        const days = options.period === 'week' ? 7 : 30;
        const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
        if (started < cutoff) return false;
      }

      if (!query) return true;
      return (
        (activity.description ?? '').toLowerCase().includes(query) ||
        activity.type.toLowerCase().includes(query) ||
        activity.source.toLowerCase().includes(query)
      );
    })
    .sort(
      (a, b) =>
        new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
    );
}

export function summarizeActivities(activities: Activity[]) {
  return activities.reduce(
    (acc, activity) => {
      acc.count += 1;
      acc.minutes += Math.round(activity.durationSeconds / 60);
      acc.points += activity.pointsAwarded ?? 0;
      acc.distanceMeters += activity.distanceMeters ?? 0;
      return acc;
    },
    { count: 0, minutes: 0, points: 0, distanceMeters: 0 },
  );
}

export const SOURCE_LABELS: Record<Activity['source'], string> = {
  MANUAL: 'Manual',
  STRAVA: 'Strava',
  HEALTH_KIT: 'Apple Saúde',
  HEALTH_CONNECT: 'Health Connect',
};

export const STATUS_LABELS: Record<Activity['status'], string> = {
  PENDING: 'Pendente',
  VALIDATED: 'Validada',
  UNDER_REVIEW: 'Em análise',
  REJECTED: 'Rejeitada',
};
