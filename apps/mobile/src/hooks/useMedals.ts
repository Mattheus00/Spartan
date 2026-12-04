import { useMemo } from 'react';
import { useAppStore } from '../stores/appStore';
import { useAuthStore } from '../stores/authStore';
import { getMedals } from '../utils/achievements';

export function useMedals() {
  const user = useAuthStore((state) => state.user);
  const challenges = useAppStore((state) => state.challenges);
  const history = useAppStore((state) => user ? state.medalHistoryByUser[user.id] : undefined);

  return useMemo(() => getMedals(user, history, challenges), [user, history, challenges]);
}
