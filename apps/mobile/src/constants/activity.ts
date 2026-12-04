import type { ActivityType } from '../types/models';

export type ActivityMeta = {
  type: ActivityType;
  label: string;
  shortLabel: string;
};

export const ACTIVITY_META: Record<ActivityType, ActivityMeta> = {
  STRENGTH: { type: 'STRENGTH', label: 'Musculação', shortLabel: 'Musculação' },
  RUNNING: { type: 'RUNNING', label: 'Corrida', shortLabel: 'Corrida' },
  WALKING: { type: 'WALKING', label: 'Caminhada', shortLabel: 'Caminhada' },
  CYCLING: { type: 'CYCLING', label: 'Ciclismo', shortLabel: 'Bike' },
  FUNCTIONAL: { type: 'FUNCTIONAL', label: 'Funcional', shortLabel: 'Funcional' },
  SWIMMING: { type: 'SWIMMING', label: 'Natação', shortLabel: 'Natação' },
  OTHER: { type: 'OTHER', label: 'Outros', shortLabel: 'Outros' },
};

export const CHECKIN_ACTIVITY_OPTIONS: ActivityType[] = [
  'STRENGTH',
  'RUNNING',
  'WALKING',
  'CYCLING',
  'FUNCTIONAL',
  'OTHER',
];
