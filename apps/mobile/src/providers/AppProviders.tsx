import React, { useEffect } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './ThemeProvider';
import { env } from '../config/env';
import { setSessionExpiredHandler } from '../services/api/client';
import { usersApi } from '../services/api/usersApi';
import { syncRemoteSocialData } from '../services/sync/remoteData';
import { secureTokens } from '../services/storage/secureTokens';
import { useAuthStore } from '../stores/authStore';
import { getLevelFromXp, getXpProgress } from '../utils/levels';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function PersistenceGate({ children }: { children: React.ReactNode }) {
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const logout = useAuthStore((s) => s.logout);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    const finish = () => setHydrated(true);

    const unsub = useAuthStore.persist.onFinishHydration(finish);
    if (useAuthStore.persist.hasHydrated()) {
      finish();
      return () => unsub();
    }

    const timer = setTimeout(finish, 4000);
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, [setHydrated]);

  useEffect(() => {
    setSessionExpiredHandler(async () => {
      const { stashAccountSession } = await import('../stores/accountSession');
      stashAccountSession();
      await logout();
      Alert.alert('Sessão expirada', 'Entre novamente para continuar.');
    });
    return () => setSessionExpiredHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!isHydrated || !isAuthenticated || env.useMocks) return;

    let cancelled = false;

    const syncSession = async () => {
      const token = await secureTokens.getAccessToken();
      if (
        !token ||
        token === 'demo-access-token' ||
        token.startsWith('demo-')
      ) {
        const { stashAccountSession } = await import('../stores/accountSession');
        stashAccountSession();
        await logout();
        return;
      }

      try {
        const me = await usersApi.me(token);
        if (cancelled) return;
        const level = getLevelFromXp(me.xp);
        const progress = getXpProgress(me.xp);
        useAuthStore.setState((state) => ({
          user: state.user
            ? {
                ...state.user,
                email: me.email,
                username: me.username,
                displayName: me.displayName,
                bio: me.bio ?? state.user.bio,
                avatarUrl: me.avatarUrl ?? state.user.avatarUrl,
                isPrivate: me.isPrivate,
                isPro: me.isPro,
                xp: me.xp,
                level: level.level,
                levelName: level.name,
                xpToNextLevel: progress.target - progress.current,
                favoriteSports:
                  (me.favoriteSports as typeof state.user.favoriteSports) ??
                  state.user.favoriteSports,
              }
            : state.user,
          hasCompletedOnboarding: Boolean(
            me.hasCompletedOnboarding ?? state.hasCompletedOnboarding,
          ),
        }));
        await syncRemoteSocialData();
      } catch (err) {
        if (cancelled) return;
        // Só desloga em falha de autenticação. Rede/5xx não devem
        // derrubar a sessão logo após um login válido.
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code?: unknown }).code ?? '')
            : '';
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message?: unknown }).message ?? '')
            : '';
        const isAuthFailure =
          code === 'UNAUTHORIZED' ||
          code === 'SESSION_EXPIRED' ||
          /sessão expirada|unauthorized|401/i.test(message);

        if (isAuthFailure) {
          const { stashAccountSession } = await import('../stores/accountSession');
          stashAccountSession();
          await logout();
        }
      }
    };

    void syncSession();
    return () => {
      cancelled = true;
    };
  }, [isHydrated, isAuthenticated, logout]);

  return <>{children}</>;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <PersistenceGate>{children}</PersistenceGate>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
