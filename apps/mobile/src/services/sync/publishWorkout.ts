import { env } from '../../config/env';
import type { Activity, ActivityType } from '../../types/models';
import { estimateActivityPoints, estimateActivityXp } from '../../utils/scoring';
import { activitiesApi } from '../api/activitiesApi';
import { uploadImageOrDataUrl } from '../media/uploadImage';
import { secureTokens } from '../storage/secureTokens';
import { useAppStore } from '../../stores/appStore';
import { syncRemoteSocialData } from './remoteData';

function newIdempotencyKey() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `workout-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export type PublishWorkoutInput = {
  type: ActivityType;
  durationMinutes: number;
  distanceMeters?: number;
  description?: string;
  photoUrl?: string;
  challengeId?: string;
};

export type PublishWorkoutResult = {
  points: number;
  xp: number;
  activity: Activity;
  pendingSync?: boolean;
};

/** Publica treino no D1 (quando API ativa) e atualiza a store local. */
export async function publishWorkout(
  input: PublishWorkoutInput,
): Promise<PublishWorkoutResult> {
  const durationSeconds = Math.round(input.durationMinutes * 60);
  const points = estimateActivityPoints(durationSeconds, input.type);
  const xp = estimateActivityXp(durationSeconds);

  if (env.useMocks) {
    const result = useAppStore.getState().submitWorkout(input);
    return { points: result.points, xp: result.xp, activity: result.activity };
  }

  const token = await secureTokens.getAccessToken();
  if (!token) {
    throw new Error('Sessão expirada. Entre novamente.');
  }

  const now = new Date();
  const started = new Date(now.getTime() - durationSeconds * 1000);
  const idempotencyKey = newIdempotencyKey();
  const photoUrl = await uploadImageOrDataUrl(input.photoUrl);
  if (input.photoUrl && !photoUrl) {
    throw new Error(
      'Não foi possível enviar a foto. Tente outra imagem ou tire uma nova foto.',
    );
  }

  const created = await activitiesApi.create(
    token,
    {
      type: input.type,
      source: 'MANUAL',
      startedAt: started.toISOString(),
      endedAt: now.toISOString(),
      durationSeconds,
      distanceMeters: input.distanceMeters,
      description: input.description,
      visibility: 'FRIENDS',
      photoUrl,
    },
    idempotencyKey,
  );

  if (photoUrl && !created.photoUrl) {
    throw new Error(
      'A foto não foi aceita pelo servidor. Tente uma imagem menor.',
    );
  }

  const activity: Activity = {
    id: created.id,
    userId: created.userId,
    type: (created.type as ActivityType) || input.type,
    source: 'MANUAL',
    status: 'VALIDATED',
    startedAt: created.startedAt,
    endedAt: created.endedAt,
    durationSeconds: created.durationSeconds,
    distanceMeters: created.distanceMeters ?? input.distanceMeters,
    photoUrl: created.photoUrl ?? photoUrl ?? input.photoUrl,
    description: input.description ?? '',
    xpAwarded: xp,
    pointsAwarded: points,
    challengeIds: input.challengeId ? [input.challengeId] : [],
    visibility: (created.visibility as Activity['visibility']) || 'FRIENDS',
    syncStatus: 'SYNCED',
    createdAt: created.createdAt,
  };

  useAppStore.getState().commitWorkout(activity);
  await syncRemoteSocialData().catch(() => {
    // commit local já garante histórico até o próximo sync.
  });

  return { points, xp, activity };
}
