import { create } from 'zustand';
import { Platform } from 'react-native';
import type { Integration, IntegrationProvider } from '../types/integrations';

const BASE: Integration[] = [
  {
    provider: 'STRAVA',
    name: 'Strava',
    description: 'Importe corridas e pedais. OAuth seguro via backend.',
    status: 'DISCONNECTED',
    platforms: ['ios', 'android', 'web'],
    note: 'Conexão real exige client ID/secret no backend. Aqui é apenas simulação de estados.',
  },
  {
    provider: 'APPLE_HEALTH',
    name: 'Apple Saúde',
    description: 'Leitura de atividades via HealthKit (iOS).',
    status: 'DISCONNECTED',
    platforms: ['ios'],
    note: 'Requer Development Build. Não disponível no Expo Go.',
  },
  {
    provider: 'HEALTH_CONNECT',
    name: 'Health Connect',
    description: 'Atividades do Android Health Connect.',
    status: 'DISCONNECTED',
    platforms: ['android'],
    note: 'Requer Development Build compatível. Não disponível no Expo Go.',
  },
];

type IntegrationsState = {
  items: Integration[];
  getVisible: () => Integration[];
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

  connect: async (provider) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.provider === provider ? { ...item, status: 'CONNECTING' } : item,
      ),
    }));
    await delay(900);
    // Simulação — não realiza OAuth real.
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

  disconnect: async (provider) => {
    await delay(400);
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
    await delay(1000);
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
