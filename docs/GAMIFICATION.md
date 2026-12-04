# Gamificação

## XP e níveis

Níveis derivados de XP acumulado (`utils/levels.ts`): Recruta → Soldado → Guerreiro → Hoplita → Elite → Lenda.

## Pontuação

`utils/scoring.ts` calcula pontos por tipo de atividade, duração e distância (fonte única no app demo).

## Sequências

Streak diário exibido na Home (`StreakWeek`) e no perfil.

## Conquistas

Tela `/achievements` com medalhas mock — backend de achievements entra com persistência real.

## Ranking / pódio

Leaderboard por desafio e ranking geral com pódio visual (`LeaderboardPodium`).

## Deduplicação

Heurística client-side (`utils/dedupe.ts`) evita contar a mesma sessão duas vezes entre fontes; API permanece autoridade (`ACTIVITY_ALREADY_REGISTERED`).
