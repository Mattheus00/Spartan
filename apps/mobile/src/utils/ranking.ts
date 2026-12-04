import type { LeaderboardEntry, Post, User } from '../types/models';

export function getRankingWeek(now: Date) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
}

export function buildWorkoutLeaderboard(
  posts: Post[],
  currentUser?: Pick<User, 'id' | 'displayName' | 'username' | 'avatarUrl'>,
  range?: { start: Date; end: Date },
): LeaderboardEntry[] {
  const entries = new Map<string, Omit<LeaderboardEntry, 'position'>>();

  for (const post of posts) {
    const { durationSeconds, pointsAwarded } = post;
    if (!durationSeconds || durationSeconds <= 0 || pointsAwarded == null || !Number.isFinite(pointsAwarded)) {
      continue;
    }
    const date = new Date(post.createdAt);
    if (!Number.isFinite(date.getTime()) || (range && (date < range.start || date >= range.end))) {
      continue;
    }

    const entry = entries.get(post.userId);
    if (entry) {
      entry.points += pointsAwarded;
      entry.completedActivities += 1;
    } else {
      const profile = currentUser?.id === post.userId ? currentUser : undefined;
      entries.set(post.userId, {
        userId: post.userId,
        displayName: profile?.displayName ?? post.displayName,
        username: profile?.username ?? post.username,
        avatarUrl: profile?.avatarUrl ?? post.avatarUrl,
        points: pointsAwarded,
        completedActivities: 1,
        positionChange: 0,
        isCurrentUser: profile !== undefined,
      });
    }
  }

  return sortLeaderboard([...entries.values()]);
}

export function sortLeaderboard(
  entries: Omit<LeaderboardEntry, 'position'>[],
): LeaderboardEntry[] {
  const sorted = [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.completedActivities - a.completedActivities;
  });

  return sorted.map((entry, index) => ({
    ...entry,
    position: index + 1,
  }));
}

export function applyPointsAndResort(
  entries: LeaderboardEntry[],
  userId: string,
  pointsDelta: number,
  activitiesDelta = 1,
): LeaderboardEntry[] {
  const previousPositions = new Map(entries.map((e) => [e.userId, e.position]));

  const updated = entries.map((entry) => {
    if (entry.userId !== userId) {
      return {
        userId: entry.userId,
        displayName: entry.displayName,
        username: entry.username,
        avatarUrl: entry.avatarUrl,
        points: entry.points,
        completedActivities: entry.completedActivities,
        positionChange: 0,
        isCurrentUser: entry.isCurrentUser,
      };
    }

    return {
      userId: entry.userId,
      displayName: entry.displayName,
      username: entry.username,
      avatarUrl: entry.avatarUrl,
      points: entry.points + pointsDelta,
      completedActivities: entry.completedActivities + activitiesDelta,
      positionChange: 0,
      isCurrentUser: entry.isCurrentUser,
    };
  });

  const resorted = sortLeaderboard(updated);

  return resorted.map((entry) => {
    const previous = previousPositions.get(entry.userId) ?? entry.position;
    return {
      ...entry,
      positionChange: previous - entry.position,
    };
  });
}
