import { env } from '../config/env';
import type { User } from '../types/models';
import { syncRemoteSocialData } from '../services/sync/remoteData';
import { useAppStore, emptyUserStats } from './appStore';
import { useAuthStore } from './authStore';

export function resolveAccountMode(_user: Pick<User, 'id'>): 'demo' | 'local' {
  return 'local';
}

export async function startAccountSession(
  user: Pick<User, 'id' | 'displayName' | 'username' | 'avatarUrl'>,
) {
  useAppStore.getState().enterAccountSession(user, resolveAccountMode(user));

  if (!env.useMocks) {
    // Evita vazar feed/histórico de outra sessão enquanto o D1 responde.
    useAppStore.setState({
      posts: [],
      activities: [],
      comments: [],
      notifications: [],
      unreadCount: 0,
    });
    try {
      await syncRemoteSocialData();
    } catch {
      // Sessão local segue; pull pode ser tentado de novo no refresh.
    }
  }
}

export function stashAccountSession() {
  useAppStore.getState().stashActiveAccount();
  if (!env.useMocks) {
    useAppStore.setState({
      posts: [],
      activities: [],
      comments: [],
      notifications: [],
      unreadCount: 0,
      stats: emptyUserStats,
      activeAccountId: null,
    });
  }
}

export async function waitForAuthHydration(timeoutMs = 4000) {
  if (useAuthStore.persist.hasHydrated()) {
    useAuthStore.getState().setHydrated(true);
    return;
  }

  await new Promise<void>((resolve) => {
    const done = () => {
      useAuthStore.getState().setHydrated(true);
      resolve();
    };
    const unsub = useAuthStore.persist.onFinishHydration(done);
    if (useAuthStore.persist.hasHydrated()) {
      unsub();
      done();
      return;
    }
    setTimeout(() => {
      unsub();
      done();
    }, timeoutMs);
  });
}
