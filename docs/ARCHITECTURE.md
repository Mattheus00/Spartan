# Arquitetura

## Mobile (`apps/mobile`)

- Expo SDK + Expo Router
- Zustand (auth, tema, offline, integrações) com AsyncStorage
- Tokens em SecureStore
- TanStack Query preparado para dados remotos
- `EXPO_PUBLIC_USE_MOCKS=true` usa fixtures; `false` usa `src/services/api/*`

## API (`api`)

- Spring Boot 21, monólito modular por pacote (`auth`, `users`, `activities`, `challenges`, `media`, `security`)
- JWT HS256 (access curto + refresh)
- Flyway (`V1` users/activities, `V2` challenges/feed/media)
- Perfil `local` com H2; produção com Postgres
- Mídia via URLs pré-assinadas R2 (stub até credenciais)

## Fronteiras

```text
Expo App  --JWT-->  Spring API  --SQL-->  Postgres
                         |
                         +--presign-->  Cloudflare R2
```

Jobs (Strava sync, fechamento de desafios) entram depois via cron/queues autenticados.
