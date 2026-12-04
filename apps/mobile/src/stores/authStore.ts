import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { env } from '../config/env';
import { authApi } from '../services/api/authApi';
import { usersApi } from '../services/api/usersApi';
import type { TokenResponse } from '../services/api/types';
import { secureTokens } from '../services/storage/secureTokens';
import { STORAGE_KEYS } from '../services/storage/keys';
import type { ActivityType, User } from '../types/models';
import { getLevelFromXp, getXpProgress } from '../utils/levels';
import { validatePassword } from '../utils/validation';

type RegisterInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

type LocalAccount = {
  email: string;
  username: string;
  passwordHash: string;
  user: User;
  hasCompletedOnboarding: boolean;
};

type AuthState = {
  isHydrated: boolean;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: User | null;
  localAccounts: LocalAccount[];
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
    avatarUrl?: string;
    isPrivate?: boolean;
    favoriteSports?: ActivityType[];
  }) => void;
  requestPasswordReset: (email: string, newPassword?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  updateUser: (patch: Partial<User>) => void;
};

async function hashPassword(password: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, password.trim());
}

function upsertLocalAccount(
  accounts: LocalAccount[],
  next: LocalAccount,
): LocalAccount[] {
  const index = accounts.findIndex((item) => item.email === next.email);
  if (index < 0) return [...accounts, next];
  const copy = [...accounts];
  copy[index] = next;
  return copy;
}

function mapTokenUser(
  apiUser: TokenResponse['user'],
  extras?: Partial<User>,
): User {
  const level = getLevelFromXp(apiUser.xp);
  const progress = getXpProgress(apiUser.xp);
  return {
    id: apiUser.id,
    email: apiUser.email,
    displayName: apiUser.displayName,
    username: apiUser.username,
    bio: extras?.bio ?? '',
    level: level.level,
    levelName: level.name,
    xp: apiUser.xp,
    xpToNextLevel: progress.target - progress.current,
    streak: extras?.streak ?? 0,
    longestStreak: extras?.longestStreak ?? 0,
    totalWorkouts: extras?.totalWorkouts ?? 0,
    friendsCount: extras?.friendsCount ?? 0,
    achievementsCount: extras?.achievementsCount ?? 0,
    isPrivate: extras?.isPrivate ?? false,
    isPro: apiUser.isPro,
    favoriteSports: extras?.favoriteSports ?? [],
    createdAt: extras?.createdAt ?? new Date().toISOString(),
  };
}

function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof TypeError) {
    return 'Sem conexão com o servidor. Verifique a internet e tente novamente.';
  }
  if (err && typeof err === 'object' && 'message' in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) {
      if (/credenciais|unauthorized|401/i.test(message)) {
        return 'E-mail ou senha incorretos.';
      }
      return message;
    }
  }
  if (err instanceof Error && err.message) {
    if (/Failed to fetch|Network request failed/i.test(err.message)) {
      return 'Sem conexão com o servidor. Verifique a internet e tente novamente.';
    }
    return err.message;
  }
  return fallback;
}

async function ensureAuthHydrated(
  get: () => AuthState,
  setHydrated: (value: boolean) => void,
) {
  if (!get().isHydrated && !useAuthStore.persist.hasHydrated()) {
    await new Promise<void>((resolve) => {
      const unsub = useAuthStore.persist.onFinishHydration(() => {
        unsub();
        resolve();
      });
      if (useAuthStore.persist.hasHydrated()) {
        unsub();
        resolve();
      }
      setTimeout(() => {
        unsub();
        resolve();
      }, 3000);
    });
    setHydrated(true);
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      isAuthenticated: false,
      hasCompletedOnboarding: false,
      user: null,
      localAccounts: [],
      isLoading: false,
      error: null,

      setHydrated: (value) => set({ isHydrated: value }),

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        await ensureAuthHydrated(get, get().setHydrated);

        const normalizedEmail = email.trim().toLowerCase();
        // Mesmo critério do worker: só espaços/quebras nas pontas.
        const normalizedPassword = String(password).replace(/^\s+|\s+$/g, '');

        if (!normalizedEmail.includes('@') || !normalizedPassword) {
          set({
            isLoading: false,
            error: 'Informe e-mail e senha.',
          });
          return false;
        }

        if (!env.useMocks) {
          try {
            // Limpa sessão antiga para não misturar token demo/JWT no meio do login.
            await secureTokens.clear();
            const tokens = await authApi.login(normalizedEmail, normalizedPassword);
            await secureTokens.save(tokens.accessToken, tokens.refreshToken);
            const user = mapTokenUser(tokens.user);
            set({
              isLoading: false,
              isAuthenticated: true,
              hasCompletedOnboarding: Boolean(tokens.user.hasCompletedOnboarding),
              user,
              error: null,
            });
            return true;
          } catch (err) {
            set({
              isLoading: false,
              isAuthenticated: false,
              user: null,
              error: apiErrorMessage(
                err,
                'E-mail ou senha incorretos. Se esqueceu, use Recuperar acesso.',
              ),
            });
            return false;
          }
        }

        set({
          isLoading: false,
          error:
            'Login local desativado. O app precisa da API na nuvem (EXPO_PUBLIC_USE_MOCKS=false).',
        });
        return false;
      },

      loginAsDemo: async () => {
        set({
          isLoading: false,
          error: 'Modo demonstração desativado. Crie uma conta ou entre com e-mail.',
        });
      },

      register: async ({ name, username, email, password }) => {
        set({ isLoading: true, error: null });

        const passwordCheck = validatePassword(password);
        if (
          !name.trim() ||
          !username.trim() ||
          !email.includes('@') ||
          !passwordCheck.valid
        ) {
          set({
            isLoading: false,
            error:
              passwordCheck.message ??
              'Preencha todos os campos. A senha deve ter ao menos 8 caracteres, uma letra maiúscula e um número.',
          });
          return false;
        }

        if (!env.useMocks) {
          try {
            const tokens = await authApi.register({
              name: name.trim(),
              username: username.trim().toLowerCase(),
              email: email.trim().toLowerCase(),
              password,
            });
            await secureTokens.save(tokens.accessToken, tokens.refreshToken);
            const user = mapTokenUser(tokens.user);
            set({
              isLoading: false,
              isAuthenticated: true,
              hasCompletedOnboarding: false,
              user,
              error: null,
            });
            return true;
          } catch (err) {
            set({
              isLoading: false,
              error: apiErrorMessage(err, 'Não foi possível criar a conta.'),
            });
            return false;
          }
        }

        await delay(500);

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim().toLowerCase();
        const accounts = get().localAccounts;

        if (accounts.some((item) => item.email === normalizedEmail)) {
          set({
            isLoading: false,
            error: 'Este e-mail já está em uso.',
          });
          return false;
        }

        if (accounts.some((item) => item.username === normalizedUsername)) {
          set({
            isLoading: false,
            error: 'Este nome de usuário já está em uso.',
          });
          return false;
        }

        const level = getLevelFromXp(0);
        const user: User = {
          id: `user-${Date.now()}`,
          email: normalizedEmail,
          displayName: name.trim(),
          username: normalizedUsername,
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

        const passwordHash = await hashPassword(password);
        const account: LocalAccount = {
          email: normalizedEmail,
          username: normalizedUsername,
          passwordHash,
          user,
          hasCompletedOnboarding: false,
        };

        await secureTokens.save('demo-access-token', 'demo-refresh-token');

        const nextAccounts = upsertLocalAccount(accounts, account);
        set({
          isLoading: false,
          isAuthenticated: true,
          hasCompletedOnboarding: false,
          user,
          localAccounts: nextAccounts,
          error: null,
        });

        try {
          await AsyncStorage.setItem(
            STORAGE_KEYS.auth,
            JSON.stringify({
              state: {
                isAuthenticated: true,
                hasCompletedOnboarding: false,
                user,
                localAccounts: nextAccounts,
              },
              version: 0,
            }),
          );
        } catch {
          // Persistência automática do zustand segue como fallback.
        }

        return true;
      },

      completeOnboarding: ({
        displayName,
        username,
        bio,
        avatarUrl,
        isPrivate,
        favoriteSports,
      }) => {
        const current = get().user;
        if (!current) return;
        const nextUser: User = {
          ...current,
          displayName: displayName || current.displayName,
          username: username || current.username,
          bio: bio ?? current.bio,
          avatarUrl: avatarUrl ?? current.avatarUrl,
          isPrivate: isPrivate ?? current.isPrivate,
          favoriteSports: favoriteSports ?? current.favoriteSports,
        };

        set((state) => ({
          hasCompletedOnboarding: true,
          user: nextUser,
          localAccounts: state.localAccounts.map((account) =>
            account.user.id === nextUser.id
              ? {
                  ...account,
                  username: nextUser.username,
                  user: nextUser,
                  hasCompletedOnboarding: true,
                }
              : account,
          ),
        }));

        if (!env.useMocks) {
          void usersApi
            .patchMe({
              displayName: nextUser.displayName,
              username: nextUser.username,
              bio: nextUser.bio,
              isPrivate: nextUser.isPrivate,
              favoriteSports: nextUser.favoriteSports,
              hasCompletedOnboarding: true,
              avatarUrl: nextUser.avatarUrl ?? null,
            })
            .catch(() => {
              // Onboarding local já aplicado; sync remoto é best-effort.
            });
        }
      },

      requestPasswordReset: async (email, newPassword) => {
        set({ isLoading: true, error: null });
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail.includes('@')) {
          set({ isLoading: false, error: 'Informe um e-mail válido.' });
          return false;
        }

        if (!env.useMocks) {
          try {
            if (newPassword) {
              const passwordCheck = validatePassword(newPassword);
              if (!passwordCheck.valid) {
                set({
                  isLoading: false,
                  error:
                    passwordCheck.message ??
                    'A senha deve ter 8+ caracteres, uma maiúscula e um número.',
                });
                return false;
              }
              await authApi.resetPassword(normalizedEmail, newPassword);
            } else {
              await authApi.forgotPassword(normalizedEmail);
            }
            set({ isLoading: false, error: null });
            return true;
          } catch (err) {
            set({
              isLoading: false,
              error: apiErrorMessage(err, 'Não foi possível redefinir a senha.'),
            });
            return false;
          }
        }

        set({
          isLoading: false,
          error: 'Redefinição indisponível sem API.',
        });
        return false;
      },

      logout: async () => {
        if (!env.useMocks) {
          try {
            const token = await secureTokens.getAccessToken();
            await authApi.logout(token ?? undefined);
          } catch {
            // Descarta tokens localmente mesmo se a API falhar.
          }
        }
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
        const nextUser = { ...current, ...patch };
        set((state) => ({
          user: nextUser,
          localAccounts: state.localAccounts.map((account) =>
            account.user.id === nextUser.id
              ? {
                  ...account,
                  username: nextUser.username,
                  email: nextUser.email,
                  user: nextUser,
                }
              : account,
          ),
        }));
      },
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        user: state.user,
        localAccounts: state.localAccounts,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn('Falha ao reidratar authStore', error);
        }
        state?.setHydrated(true);
      },
    },
  ),
);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
