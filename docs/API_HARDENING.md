# Endurecimento da API (Workers)

## Já no Worker

| Área | Rotas / comportamento |
|------|------------------------|
| Rate limit | `POST /auth/login|register|password/reset` — 30 req/min/IP |
| Logout | Invalida refresh + blacklist `jti` do access |
| Mídia R2 | `POST /media/presigned-upload`, `PUT /media/:id/content`, `POST /media/:id/confirm`, `GET /media/public/:id` |
| OAuth | `POST /auth/oauth/google\|apple` → `501` até secrets |
| Strava | `POST /integrations/strava/start`, `GET /integrations/strava/callback` |
| Saúde | `POST /integrations/health/sync` |
| Billing | `GET /billing/entitlements`, `POST /billing/revenuecat-webhook` |

## Secrets (Wrangler)

```bash
npx wrangler secret put JWT_SECRET
npx wrangler secret put STRAVA_CLIENT_ID
npx wrangler secret put STRAVA_CLIENT_SECRET
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put APPLE_CLIENT_ID
npx wrangler secret put REVENUECAT_WEBHOOK_SECRET
```

## R2

```bash
npx wrangler r2 bucket create spartan-media
```

Depois descomente o bloco `r2_buckets` em `wrangler.jsonc` e faça redeploy.

Sem R2, o app continua salvando fotos comprimidas como data URL no D1.

## Migração

```bash
npm run db:migrate:remote
```

Inclui `0004_harden_api.sql` (media, oauth, integrations, billing, revoked tokens).
