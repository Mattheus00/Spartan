import type { Achievement } from '../types/models';

export type MedalCategory = 'Treinos' | 'Constância' | 'Distância' | 'Desafios';
export type MedalSymbol =
  | 'spark' | 'dumbbell' | 'shield' | 'flame' | 'sun' | 'return'
  | 'route' | 'mountain' | 'timer' | 'layers' | 'trophy' | 'crown' | 'users';
export type MedalMetric =
  | 'workouts' | 'streak' | 'earlyWorkouts' | 'comeback'
  | 'distance' | 'bestRun' | 'duration' | 'sports' | 'wins' | 'officialWins' | 'teamChallenges';

type MedalDefinition = Pick<Achievement, 'code' | 'name' | 'description' | 'rarity' | 'target'> & {
  category: MedalCategory;
  symbol: MedalSymbol;
  metric: MedalMetric;
};

export const MEDAL_DEFINITIONS: readonly MedalDefinition[] = [
  { code: 'FIRST_WORKOUT', name: 'Primeiro treino', description: 'Registre seu primeiro treino.', rarity: 'COMMON', target: 1, category: 'Treinos', symbol: 'spark', metric: 'workouts' },
  { code: 'FIVE_WORKOUTS', name: 'Primeiros passos', description: 'Registre 5 treinos.', rarity: 'COMMON', target: 5, category: 'Treinos', symbol: 'dumbbell', metric: 'workouts' },
  { code: 'TEN_WORKOUTS', name: 'Ritmo certo', description: 'Registre 10 treinos.', rarity: 'COMMON', target: 10, category: 'Treinos', symbol: 'dumbbell', metric: 'workouts' },
  { code: 'TWENTY_FIVE_WORKOUTS', name: 'Temperado', description: 'Registre 25 treinos.', rarity: 'RARE', target: 25, category: 'Treinos', symbol: 'shield', metric: 'workouts' },
  { code: 'FORGED', name: 'Forjado', description: 'Registre 50 treinos.', rarity: 'RARE', target: 50, category: 'Treinos', symbol: 'shield', metric: 'workouts' },
  { code: 'VETERAN', name: 'Veterano', description: 'Registre 100 treinos.', rarity: 'EPIC', target: 100, category: 'Treinos', symbol: 'dumbbell', metric: 'workouts' },
  { code: 'GUARDIAN', name: 'Guardião', description: 'Registre 250 treinos.', rarity: 'EPIC', target: 250, category: 'Treinos', symbol: 'shield', metric: 'workouts' },
  { code: 'LEGENDARY', name: 'Lendário', description: 'Registre 500 treinos.', rarity: 'LEGENDARY', target: 500, category: 'Treinos', symbol: 'crown', metric: 'workouts' },
  { code: 'ACTIVE_HOURS', name: 'Resistência', description: 'Acumule 300 minutos de treino.', rarity: 'RARE', target: 18_000, category: 'Treinos', symbol: 'timer', metric: 'duration' },
  { code: 'MULTISPORT', name: 'Versátil', description: 'Registre treinos em 3 modalidades diferentes.', rarity: 'RARE', target: 3, category: 'Treinos', symbol: 'layers', metric: 'sports' },
  { code: 'THREE_DAYS', name: 'Embalado', description: 'Treine por 3 dias seguidos.', rarity: 'COMMON', target: 3, category: 'Constância', symbol: 'flame', metric: 'streak' },
  { code: 'UNSHAKEABLE', name: 'Inabalável', description: 'Treine por 7 dias seguidos.', rarity: 'RARE', target: 7, category: 'Constância', symbol: 'flame', metric: 'streak' },
  { code: 'FOURTEEN_DAYS', name: 'Guarda firme', description: 'Treine por 14 dias seguidos.', rarity: 'RARE', target: 14, category: 'Constância', symbol: 'flame', metric: 'streak' },
  { code: 'UNSTOPPABLE', name: 'Imparável', description: 'Treine por 30 dias seguidos.', rarity: 'EPIC', target: 30, category: 'Constância', symbol: 'flame', metric: 'streak' },
  { code: 'SIXTY_DAYS', name: 'Vigília', description: 'Treine por 60 dias seguidos.', rarity: 'LEGENDARY', target: 60, category: 'Constância', symbol: 'flame', metric: 'streak' },
  { code: 'EARLY_BIRD', name: 'Madrugador', description: 'Comece 5 treinos antes das 7h.', rarity: 'RARE', target: 5, category: 'Constância', symbol: 'sun', metric: 'earlyWorkouts' },
  { code: 'COMEBACK', name: 'Retorno', description: 'Volte a treinar após 7 dias completos de pausa.', rarity: 'COMMON', target: 1, category: 'Constância', symbol: 'return', metric: 'comeback' },
  { code: 'FIRST_5K', name: 'Primeiros 5K', description: 'Registre uma corrida de pelo menos 5 km.', rarity: 'COMMON', target: 5_000, category: 'Distância', symbol: 'route', metric: 'bestRun' },
  { code: 'FIRST_10K', name: 'Passada longa', description: 'Registre uma corrida de pelo menos 10 km.', rarity: 'RARE', target: 10_000, category: 'Distância', symbol: 'mountain', metric: 'bestRun' },
  { code: 'DISTANCE_25K', name: 'Estrada aberta', description: 'Acumule 25 km em treinos com distância.', rarity: 'RARE', target: 25_000, category: 'Distância', symbol: 'route', metric: 'distance' },
  { code: 'MARATHONER', name: 'Maratonista', description: 'Acumule 100 km em treinos com distância.', rarity: 'EPIC', target: 100_000, category: 'Distância', symbol: 'mountain', metric: 'distance' },
  { code: 'BROTHERHOOD', name: 'Irmandade', description: 'Participe de um desafio em equipe.', rarity: 'RARE', target: 1, category: 'Desafios', symbol: 'users', metric: 'teamChallenges' },
  { code: 'FIRST_WIN', name: 'Primeira vitória', description: 'Termine um desafio em primeiro lugar.', rarity: 'EPIC', target: 1, category: 'Desafios', symbol: 'trophy', metric: 'wins' },
  { code: 'CHAMPION', name: 'Campeão', description: 'Termine um desafio oficial em primeiro lugar.', rarity: 'LEGENDARY', target: 1, category: 'Desafios', symbol: 'crown', metric: 'officialWins' },
];

export const MEDAL_CATEGORIES: readonly MedalCategory[] = ['Treinos', 'Constância', 'Distância', 'Desafios'];

export const RARITY_LABELS = {
  COMMON: 'Comum',
  RARE: 'Rara',
  EPIC: 'Épica',
  LEGENDARY: 'Lendária',
} satisfies Record<Achievement['rarity'], string>;
