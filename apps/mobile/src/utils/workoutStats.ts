import type { Activity, ActivityType, UserStats } from '../types/models';
import { estimateActivityPoints, estimateActivityXp } from './scoring';

const EMPTY_STATS: UserStats = {
  weeklyPoints: 0,
  weeklyWorkouts: 0,
  weeklyMinutes: 0,
  monthlyDistanceMeters: 0,
  activeDaysThisWeek: [false, false, false, false, false, false, false],
};

const DAY_MS = 86_400_000;

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Segunda-feira 00:00 local — alinhado ao StreakWeek (índice 0 = seg). */
export function startOfWeekMonday(now = new Date()) {
  const day = startOfLocalDay(now);
  const offset = (day.getDay() + 6) % 7;
  day.setDate(day.getDate() - offset);
  return day;
}

function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

function dayKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Atribui pontos/XP estimados respeitando o teto diário. */
export function scoreActivities(activities: Activity[]): Activity[] {
  const ordered = [...activities].sort(
    (a, b) => Date.parse(a.endedAt) - Date.parse(b.endedAt),
  );
  const earnedByDay = new Map<string, number>();

  return ordered.map((activity) => {
    const ended = new Date(activity.endedAt);
    const key = Number.isFinite(ended.getTime()) ? dayKey(ended) : 'unknown';
    const already = earnedByDay.get(key) ?? 0;
    const type = (activity.type || 'OTHER') as ActivityType;
    const points =
      activity.pointsAwarded && activity.pointsAwarded > 0
        ? activity.pointsAwarded
        : estimateActivityPoints(activity.durationSeconds, type, already);
    const xp =
      activity.xpAwarded && activity.xpAwarded > 0
        ? activity.xpAwarded
        : estimateActivityXp(activity.durationSeconds);

    earnedByDay.set(key, already + points);
    return {
      ...activity,
      pointsAwarded: points,
      xpAwarded: xp,
    };
  });
}

export function deriveWeeklyStats(
  activities: Activity[],
  now = new Date(),
): UserStats {
  if (!activities.length) return { ...EMPTY_STATS };

  const weekStart = startOfWeekMonday(now).getTime();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const activeDaysThisWeek = [false, false, false, false, false, false, false];

  let weeklyPoints = 0;
  let weeklyWorkouts = 0;
  let weeklyMinutes = 0;
  let monthlyDistanceMeters = 0;

  for (const activity of activities) {
    const ended = new Date(activity.endedAt);
    if (!Number.isFinite(ended.getTime())) continue;
    const endedMs = ended.getTime();
    const points = activity.pointsAwarded ?? 0;
    const minutes = Math.max(1, Math.round(activity.durationSeconds / 60));

    if (endedMs >= weekStart) {
      weeklyPoints += points;
      weeklyWorkouts += 1;
      weeklyMinutes += minutes;
      const dayIndex = (ended.getDay() + 6) % 7;
      activeDaysThisWeek[dayIndex] = true;
    }

    if (endedMs >= monthStart) {
      monthlyDistanceMeters += activity.distanceMeters ?? 0;
    }
  }

  return {
    weeklyPoints,
    weeklyWorkouts,
    weeklyMinutes,
    monthlyDistanceMeters,
    activeDaysThisWeek,
  };
}

/** Sequência atual: dias consecutivos até hoje (ou ontem se hoje ainda não treinou). */
export function deriveCurrentStreak(activities: Activity[], now = new Date()): number {
  const days = new Set<number>();
  for (const activity of activities) {
    const ended = new Date(activity.endedAt);
    if (!Number.isFinite(ended.getTime())) continue;
    days.add(calendarDay(ended));
  }
  if (!days.size) return 0;

  let cursor = calendarDay(now);
  if (!days.has(cursor)) {
    cursor -= 1;
  }
  if (!days.has(cursor)) return 0;

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function deriveLongestStreak(activities: Activity[]): number {
  const uniqueDays = [
    ...new Set(
      activities
        .map((activity) => {
          const ended = new Date(activity.endedAt);
          return Number.isFinite(ended.getTime()) ? calendarDay(ended) : NaN;
        })
        .filter((day) => Number.isFinite(day)),
    ),
  ].sort((a, b) => a - b);

  if (!uniqueDays.length) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (uniqueDays[i] === uniqueDays[i - 1] + 1) {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
}
