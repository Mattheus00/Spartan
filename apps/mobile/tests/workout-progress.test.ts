import type { Post } from '../src/types/models';
import { formatChallengeProgress, parseChallengeGoal } from '../src/utils/challengeGoals';
import { parseDistanceMeters } from '../src/utils/numberInput';
import { buildWorkoutLeaderboard, getRankingWeek } from '../src/utils/ranking';

describe('distances and challenge goals', () => {
  it('uses the same meters for decimal comma and decimal point', () => {
    expect(parseDistanceMeters('5,2')).toBe(5200);
    expect(parseDistanceMeters('5.2')).toBe(5200);
    expect(parseDistanceMeters('5,2 km')).toBeUndefined();
    expect(parseDistanceMeters('0')).toBeUndefined();
  });

  it('rejects zero or fractional count goals and formats stored distances in kilometers', () => {
    expect(parseChallengeGoal('WORKOUTS', '0')).toBeUndefined();
    expect(parseChallengeGoal('WORKOUTS', '5,2')).toBeUndefined();
    expect(parseChallengeGoal('DISTANCE', '5,2')).toBe(5200);
    expect(formatChallengeProgress({
      goalType: 'DISTANCE',
      currentUserProgress: 28400,
      goalValue: 100000,
    })).toBe('28,4 de 100 km');
  });
});

function workout(userId: string, date: Date, pointsAwarded: number): Post {
  return {
    id: `${userId}-${date.toISOString()}`,
    userId,
    displayName: userId,
    username: userId,
    title: 'Corrida',
    type: 'RUNNING',
    createdAt: date.toISOString(),
    durationSeconds: 1800,
    pointsAwarded,
    likesCount: 0,
    commentsCount: 0,
    likedByMe: false,
  };
}

it('groups only workout points and respects the Monday-to-Sunday bounds', () => {
  const week = getRankingWeek(new Date(2026, 11, 1, 12));
  const monday = workout('Ana', new Date(2026, 10, 30), 50);
  const tuesday = workout('Ana', new Date(2026, 11, 1), 80);
  const previous = workout('Bruno', new Date(2026, 10, 29, 23, 59), 200);
  const next = workout('Bruno', new Date(2026, 11, 7), 70);
  const achievement = { ...tuesday, durationSeconds: undefined, pointsAwarded: 1000 };
  const posts = [monday, previous, tuesday, next, achievement];
  const profile = { id: 'Ana', displayName: 'Ana do perfil', username: 'ana', avatarUrl: 'perfil.png' };

  expect(buildWorkoutLeaderboard(posts, profile, week)).toMatchObject([
    {
      userId: 'Ana',
      points: 130,
      completedActivities: 2,
      position: 1,
      isCurrentUser: true,
      avatarUrl: 'perfil.png',
    },
  ]);
  expect(buildWorkoutLeaderboard(posts, profile)).toMatchObject([
    { userId: 'Bruno', points: 270, completedActivities: 2, position: 1 },
    { userId: 'Ana', points: 130, position: 2 },
  ]);
});
