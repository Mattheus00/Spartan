import { create } from 'zustand';
import type { ActivityType } from '../types/models';

export type OnboardingGoal =
  | 'routine'
  | 'health'
  | 'compete'
  | 'conditioning'
  | 'track'
  | 'consistency';

type OnboardingState = {
  goals: OnboardingGoal[];
  sports: ActivityType[];
  displayName: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  isPrivate: boolean;
  notificationsEnabled: boolean;
  toggleGoal: (goal: OnboardingGoal) => void;
  toggleSport: (sport: ActivityType) => void;
  setProfile: (patch: {
    displayName?: string;
    username?: string;
    bio?: string;
    avatarUrl?: string;
    isPrivate?: boolean;
  }) => void;
  setNotificationsEnabled: (value: boolean) => void;
  reset: () => void;
};

const initial = {
  goals: [] as OnboardingGoal[],
  sports: [] as ActivityType[],
  displayName: '',
  username: '',
  bio: '',
  avatarUrl: undefined as string | undefined,
  isPrivate: false,
  notificationsEnabled: false,
};

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...initial,

  toggleGoal: (goal) => {
    const current = get().goals;
    set({
      goals: current.includes(goal)
        ? current.filter((item) => item !== goal)
        : [...current, goal],
    });
  },

  toggleSport: (sport) => {
    const current = get().sports;
    set({
      sports: current.includes(sport)
        ? current.filter((item) => item !== sport)
        : [...current, sport],
    });
  },

  setProfile: (patch) => set(patch),

  setNotificationsEnabled: (value) => set({ notificationsEnabled: value }),

  reset: () => set(initial),
}));

export const GOAL_OPTIONS: { id: OnboardingGoal; label: string }[] = [
  { id: 'routine', label: 'Criar uma rotina de treino' },
  { id: 'health', label: 'Melhorar minha saúde' },
  { id: 'compete', label: 'Competir com amigos' },
  { id: 'conditioning', label: 'Ganhar condicionamento' },
  { id: 'track', label: 'Acompanhar minha evolução' },
  { id: 'consistency', label: 'Manter a constância' },
];
