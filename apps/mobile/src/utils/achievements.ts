import { MEDAL_DEFINITIONS, type MedalCategory, type MedalMetric, type MedalSymbol } from '../constants/achievements';
import type { Achievement, Activity, ActivityType, Challenge, User } from '../types/models';

export type MedalWorkout = Pick<Activity, 'id' | 'type' | 'startedAt' | 'endedAt' | 'durationSeconds' | 'distanceMeters'>;
export type MedalHistory = { startingWorkoutCount: number; workouts: MedalWorkout[] };
export type Medal = Achievement & {
  category: MedalCategory;
  symbol: MedalSymbol;
  metric: MedalMetric;
};

const dayMilliseconds = 86_400_000;
const valueFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMilliseconds;
}

export function getMedals(
  user: Pick<User, 'id' | 'totalWorkouts'> | null,
  history: MedalHistory | undefined,
  challenges: readonly Challenge[],
): Medal[] {
  const ordered = [...(history?.workouts ?? [])].sort((a, b) => Date.parse(a.endedAt) - Date.parse(b.endedAt));
  const metrics: Record<MedalMetric, number> = {
    workouts: Math.max(0, history?.startingWorkoutCount ?? user?.totalWorkouts ?? 0),
    streak: 0,
    earlyWorkouts: 0,
    comeback: 0,
    distance: 0,
    bestRun: 0,
    duration: 0,
    sports: 0,
    wins: 0,
    officialWins: 0,
    teamChallenges: 0,
  };

  const unlocked = new Map<string, string | undefined>();

  const registerMilestones = (at: string) => {
    for (const medal of MEDAL_DEFINITIONS) {
      if (metrics[medal.metric] >= medal.target && !unlocked.has(medal.code)) {
        unlocked.set(medal.code, at);
      }
    }
  };

  const sports = new Set<ActivityType>();
  let lastDay: number | undefined;
  let streak = 0;
  for (const workout of ordered) {
    const ended = new Date(workout.endedAt);
    if (!Number.isFinite(ended.getTime())) continue;

    const day = calendarDay(ended);
    if (lastDay !== day) {
      const gap = lastDay === undefined ? 0 : day - lastDay;
      if (gap >= 8) metrics.comeback = 1;
      streak = gap === 1 ? streak + 1 : 1;
      metrics.streak = Math.max(metrics.streak, streak);
      lastDay = day;
    }

    const distance = workout.distanceMeters ?? 0;
    metrics.workouts += 1;
    metrics.duration += workout.durationSeconds;
    metrics.distance += distance;
    if (workout.type === 'RUNNING') metrics.bestRun = Math.max(metrics.bestRun, distance);
    if (new Date(workout.startedAt).getHours() < 7) metrics.earlyWorkouts += 1;
    if (workout.type !== 'OTHER') sports.add(workout.type);
    metrics.sports = sports.size;
    registerMilestones(workout.endedAt);
  }

  const eligibleChallenges = challenges
    .filter((challenge) => user && challenge.ownerId === user.id)
    .sort((a, b) => Date.parse(a.endDate) - Date.parse(b.endDate));
  for (const challenge of eligibleChallenges) {
    if (challenge.identity === 'BROTHERHOOD' && (challenge.currentUserProgress ?? 0) > 0) {
      metrics.teamChallenges = 1;
      if (!unlocked.has('BROTHERHOOD')) unlocked.set('BROTHERHOOD', undefined);
    }
    if (challenge.status === 'FINISHED' && challenge.currentUserPosition === 1) {
      metrics.wins += 1;
      if (challenge.isOfficial) metrics.officialWins += 1;
      registerMilestones(challenge.endDate);
    }
  }

  return MEDAL_DEFINITIONS.map((medal) => ({
    ...medal,
    id: medal.code,
    progress: unlocked.has(medal.code) ? medal.target : Math.min(metrics[medal.metric], medal.target),
    unlocked: unlocked.has(medal.code),
    unlockedAt: unlocked.get(medal.code),
  }));
}

export function formatMedalProgress({ metric, progress, target }: Medal) {
  const range = (current: number, goal: number) =>
    valueFormat.format(current) + ' de ' + valueFormat.format(goal);
  if (metric === 'distance' || metric === 'bestRun') return range(progress / 1000, target / 1000) + ' km';
  if (metric === 'duration') return range(Math.floor(progress / 60), target / 60) + ' min';
  return range(progress, target);
}
