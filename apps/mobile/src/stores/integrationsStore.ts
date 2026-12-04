import { create } from 'zustand';
import { Linking, Platform } from 'react-native';
import { env } from '../config/env';
import { integrationsApi } from '../services/api/integrationsApi';
import type { Integration, IntegrationProvider } from '../types/integrations';

const BASE: Integration[] = [
  {
    provider: 'STRAVA',
    name: 'Strava',
    description: 'Importe corridas e pedais. OAuth seguro via backend.',
    status: 'DISCONNECTED',
    platforms: ['ios', 'android', 'web'],
    note: 'Requer STRAVA_CLIENT_ID/SECRET no Worker.',
  },
  {
    provider: 'APPLE_HEALTH',
    name: 'Apple Saúde',
    description: 'Leitura de atividades via HealthKit (iOS).',
    status: 'DISCONNECTED',
    platforms: ['ios'],
    note: 'Requer Development Build. Endpoint /integrations/health/sync pronto.',
  },
  {
    provider: 'HEALTH_CONNECT',
    name: 'Health Connect',
    description: 'Atividades do Android Health Connect.',
    status: 'DISCONNECTED',
    platforms: ['android'],
    note: 'Requer Development Build. Endpoint /integrations/health/sync pronto.',
  },
];

type IntegrationsState = {
  items: Integration[];
  getVisible: () => Integration[];
  refreshFromApi: () => Promise<void>;
  connect: (provider: IntegrationProvider) => Promise<void>;
  disconnect: (provider: IntegrationProvider) => Promise<void>;
  sync: (provider: IntegrationProvider) => Promise<void>;
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const useIntegrationsStore = create<IntegrationsState>((set, get) => ({
  items: BASE,

  getVisible: () => {
    const platform =
      Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
    return get().items.filter((item) => item.platforms.includes(platform));
  },

  refreshFromApi: async () => {
    if (env.useMocks) return;
    try {
      const remote = await integrationsApi.list();
      set((state) => ({
        items: state.items.map((item) => {
          const match = remote.items.find((row) => row.provider === item.provider);
          if (!match) return item;
          return {
            ...item,
            status: (match.status as Integration['status']) || item.status,
            lastSyncedAt: match.lastSyncedAt ?? item.lastSyncedAt,
          };
        }),
      }));
    } catch {
      // Mantém estado local.
    }
  },

  connect: async (provider) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider ? { ...item, status: 'CONNECTING' } : item,
      ),
    }));

    if (!env.useMocks && provider === 'STRAVA') {
      try {
        const { authorizeUrl } = await integrationsApi.startStrava();
        await Linking.openURL(authorizeUrl);
        set((state) => ({
          items: state.items.map((item) =>
            item.provider === provider
              ? {
                  ...item,
                  status: 'DISCONNECTED',
                  note: 'Conclua o OAuth no Strava e volte ao app.',
                }
              : item,
          ),
        }));
        return;
      } catch (err) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message?: unknown }).message)
            : 'Strava ainda não configurado no backend.';
        set((state) => ({
          items: state.items.map((item) =>
            item.provider === provider
              ? { ...item, status: 'DISCONNECTED', note: message }
              : item,
          ),
        }));
        return;
      }
    }

    if (!env.useMocks && (provider === 'APPLE_HEALTH' || provider === 'HEALTH_CONNECT')) {
      try {
        const result = await integrationsApi.syncHealth({ provider, activities: [] });
        set((state) => ({
          items: state.items.map((item) =>
            item.provider === provider
              ? {
                  ...item,
                  status: 'CONNECTED',
                  lastSyncedAt: result.lastSyncedAt,
                  note: result.note || item.note,
                }
              : item,
          ),
        }));
        return;
      } catch (err) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message?: unknown }).message)
            : 'Falha ao sincronizar saúde.';
        set((state) => ({
          items: state.items.map((item) =>
            item.provider === provider
              ? { ...item, status: 'DISCONNECTED', note: message }
              : item,
          ),
        }));
        return;
      }
    }

    await delay(700);
    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider
          ? {
              ...item,
              status: 'CONNECTED',
              lastSyncedAt: new Date().toISOString(),
              note: 'Simulado localmente (API mocks/offline).',
            }
          : item,
      ),
    }));
  },

  disconnect: async (provider) => {
    await delay(300);
    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider
          ? { ...item, status: 'DISCONNECTED', lastSyncedAt: undefined }
          : item,
      ),
    }));
  },

  sync: async (provider) => {
    const current = get().items.find((item) => item.provider === provider);
    if (!current || current.status === 'DISCONNECTED') return;

    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider ? { ...item, status: 'SYNCING' } : item,
      ),
    }));

    if (!env.useMocks && (provider === 'APPLE_HEALTH' || provider === 'HEALTH_CONNECT')) {
      try {
        const result = await integrationsApi.syncHealth({ provider, activities: [] });
        set((state) => ({
          items: state.items.map((item) =>
            item.provider === provider
              ? {
                  ...item,
                  status: 'CONNECTED',
                  lastSyncedAt: result.lastSyncedAt,
                  note: result.note || item.note,
                }
              : item,
          ),
        }));
        return;
      } catch {
        // cai no fallback
      }
    }

    await delay(800);
    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider
          ? {
              ...item,
              status: 'CONNECTED',
              lastSyncedAt: new Date().toISOString(),
            }
          : item,
      ),
    }));
  },
}));
