import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CURRENT_USER_ID,
  DEMO_CREDENTIALS,
  mockUsers,
} from '../services/mocks/fixtures';
import { secureTokens } from '../services/storage/secureTokens';
import { STORAGE_KEYS } from '../services/storage/keys';
import type { ActivityType, User } from '../types/models';
import { getLevelFromXp } from '../utils/levels';

type RegisterInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

type AuthState = {
  isHydrated: boolean;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  setHydrated: (value: boolean) => void;
  login: (email: string, password: string) => Promise<boolean>;
  loginAsDemo: () => Promise<void>;
  register: (input: RegisterInput) => Promise<boolean>;
  completeOnboarding: (input: {
    displayName: string;
    username: string;
    bio?: string;
    isPrivate?: boolean;
    favoriteSports?: ActivityType[];
  }) => void;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  updateUser: (patch: Partial<User>) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      isAuthenticated: false,
      hasCompletedOnboarding: false,
      user: null,
      isLoading: false,
      error: null,

      setHydrated: (value) => set({ isHydrated: value }),

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        await delay(700);

        const normalized = email.trim().toLowerCase();
        const user = mockUsers.find((item) => item.email.toLowerCase() === normalized);

        if (
          !user ||
          (normalized === DEMO_CREDENTIALS.email.toLowerCase() &&
            password !== DEMO_CREDENTIALS.password) ||
          (normalized !== DEMO_CREDENTIALS.email.toLowerCase() && password.length < 6)
        ) {
          set({
            isLoading: false,
            error: 'Credenciais inválidas. Use matheus@spartan.app / Spartan123',
          });
          return false;
        }

        await secureTokens.save('demo-access-token', 'demo-refresh-token');

        set({
          isLoading: false,
          isAuthenticated: true,
          hasCompletedOnboarding: true,
          user: user.id === CURRENT_USER_ID ? user : mockUsers[0],
          error: null,
        });
        return true;
      },

      loginAsDemo: async () => {
        set({ isLoading: true, error: null });
        await delay(500);
        await secureTokens.save('demo-access-token', 'demo-refresh-token');
        set({
          isLoading: false,
          isAuthenticated: true,
          hasCompletedOnboarding: true,
          user: mockUsers[0],
        });
      },

      register: async ({ name, username, email, password }) => {
        set({ isLoading: true, error: null });
        await delay(800);

        if (!name.trim() || !username.trim() || !email.includes('@') || password.length < 8) {
          set({
            isLoading: false,
            error: 'Preencha todos os campos. A senha deve ter ao menos 8 caracteres.',
          });
          return false;
        }

        if (mockUsers.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
          set({
            isLoading: false,
            error: 'Este nome de usuário já está em uso.',
          });
          return false;
        }

        const level = getLevelFromXp(0);
        const user: User = {
          id: `user-${Date.now()}`,
          email: email.trim().toLowerCase(),
          displayName: name.trim(),
          username: username.trim().toLowerCase(),
          bio: '',
          level: level.level,
          levelName: level.name,
          xp: 0,
          xpToNextLevel: 499,
          streak: 0,
          longestStreak: 0,
          totalWorkouts: 0,
          friendsCount: 0,
          achievementsCount: 0,
          isPrivate: false,
          isPro: false,
          favoriteSports: [],
          createdAt: new Date().toISOString(),
        };

        await secureTokens.save('demo-access-token', 'demo-refresh-token');

        set({
          isLoading: false,
          isAuthenticated: true,
          hasCompletedOnboarding: false,
          user,
          error: null,
        });
        return true;
      },

      completeOnboarding: ({ displayName, username, bio, isPrivate, favoriteSports }) => {
        const current = get().user;
        if (!current) return;
        set({
          hasCompletedOnboarding: true,
          user: {
            ...current,
            displayName: displayName || current.displayName,
            username: username || current.username,
            bio: bio ?? current.bio,
            isPrivate: isPrivate ?? current.isPrivate,
            favoriteSports: favoriteSports ?? current.favoriteSports,
          },
        });
      },

      requestPasswordReset: async (_email) => {
        set({ isLoading: true, error: null });
        await delay(700);
        set({ isLoading: false });
      },

      logout: async () => {
        await secureTokens.clear();
        set({
          isAuthenticated: false,
          hasCompletedOnboarding: false,
          user: null,
          error: null,
        });
      },

      clearError: () => set({ error: null }),

      updateUser: (patch) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...patch } });
      },
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
