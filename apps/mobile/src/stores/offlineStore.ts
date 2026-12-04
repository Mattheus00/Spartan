import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Activity, ActivityType, SyncStatus } from '../types/models';
import { CURRENT_USER_ID } from '../services/mocks/fixtures';
import { STORAGE_KEYS } from '../services/storage/keys';
import { estimateActivityPoints, estimateActivityXp } from '../utils/scoring';
import { useAuthStore } from './authStore';
import { useAppStore } from './appStore';

export type PendingWorkout = {
  localId: string;
  userId?: string;
  startingWorkoutCount?: number;
  type: ActivityType;
  durationMinutes: number;
  distanceMeters?: number;
  description?: string;
  photoUrl?: string;
  challengeId?: string;
  createdAt: string;
  syncStatus: SyncStatus;
  errorMessage?: string;
};

type OfflineState = {
  isOnline: boolean;
  pending: PendingWorkout[];
  setOnline: (value: boolean) => void;
  enqueueWorkout: (
    input: Omit<PendingWorkout, 'localId' | 'userId' | 'startingWorkoutCount' | 'createdAt' | 'syncStatus'>,
  ) => PendingWorkout;
  markUploading: (localId: string) => void;
  markSynced: (localId: string) => void;
  markFailed: (localId: string, message: string) => void;
  removePending: (localId: string) => void;
  clearQueue: () => void;
  syncAll: () => Promise<{ synced: number; failed: number }>;
  toActivity: (item: PendingWorkout) => Activity;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      isOnline: true,
      pending: [],

      setOnline: (value) => set({ isOnline: value }),

      enqueueWorkout: (input) => {
        const user = useAuthStore.getState().user;
        const item: PendingWorkout = {
          ...input,
          userId: user?.id ?? CURRENT_USER_ID,
          startingWorkoutCount: user?.totalWorkouts,
          localId: `local-${Date.now()}`,
          createdAt: new Date().toISOString(),
          syncStatus: get().isOnline ? 'PENDING' : 'LOCAL_DRAFT',
        };
        set((state) => ({ pending: [item, ...state.pending] }));
        return item;
      },

      markUploading: (localId) => {
        set((state) => ({
          pending: state.pending.map((item) =>
            item.localId === localId ? { ...item, syncStatus: 'UPLOADING' } : item,
          ),
        }));
      },

      markSynced: (localId) => {
        set((state) => ({
          pending: state.pending.map((item) =>
            item.localId === localId ? { ...item, syncStatus: 'SYNCED' } : item,
          ),
        }));
      },

      clearQueue: () => set({ pending: [] }),

      markFailed: (localId, message) => {
        set((state) => ({
          pending: state.pending.map((item) =>
            item.localId === localId
              ? { ...item, syncStatus: 'FAILED', errorMessage: message }
              : item,
          ),
        }));
      },

      removePending: (localId) => {
        set((state) => ({
          pending: state.pending.filter((item) => item.localId !== localId),
        }));
      },

      syncAll: async () => {
        if (!get().isOnline) {
          return { synced: 0, failed: 0 };
        }

        const queue = get().pending.filter(
          (item) =>
            item.syncStatus === 'PENDING' ||
            item.syncStatus === 'LOCAL_DRAFT' ||
            item.syncStatus === 'FAILED',
        );

        let synced = 0;
        let failed = 0;

        for (const item of queue) {
          const current = get().pending.find((entry) => entry.localId === item.localId);
          if (!current || current.syncStatus === 'UPLOADING' || current.syncStatus === 'SYNCED') continue;
          get().markUploading(item.localId);
          await delay(500);
          if (!get().pending.some((entry) => entry.localId === item.localId && entry.syncStatus === 'UPLOADING')) continue;
          const activity = get().toActivity({ ...item, syncStatus: 'SYNCED' });
          useAppStore.getState().recordMedalWorkout(activity.userId, activity, item.startingWorkoutCount);
          get().markSynced(item.localId);
          synced += 1;
          await delay(150);
          get().removePending(item.localId);
        }

        return { synced, failed };
      },

      toActivity: (item) => {
        const durationSeconds = item.durationMinutes * 60;
        const now = new Date(item.createdAt);
        const started = new Date(now.getTime() - durationSeconds * 1000);
        return {
          id: item.localId,
          userId: item.userId ?? CURRENT_USER_ID,
          type: item.type,
          source: 'MANUAL',
          status: item.syncStatus === 'SYNCED' ? 'VALIDATED' : 'PENDING',
          startedAt: started.toISOString(),
          endedAt: now.toISOString(),
          durationSeconds,
          distanceMeters: item.distanceMeters,
          photoUrl: item.photoUrl,
          description: item.description,
          xpAwarded: estimateActivityXp(durationSeconds),
          pointsAwarded: estimateActivityPoints(durationSeconds, item.type),
          challengeIds: item.challengeId ? [item.challengeId] : [],
          visibility: 'FRIENDS',
          syncStatus: item.syncStatus,
          createdAt: item.createdAt,
        };
      },
    }),
    {
      name: STORAGE_KEYS.offlineQueue,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        pending: state.pending,
      }),
    },
  ),
);
