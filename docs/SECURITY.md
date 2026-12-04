# Segurança

## Mobile

- Access/refresh tokens no SecureStore
- Estado de sessão no AsyncStorage sem secrets
- Mocks padrão (`EXPO_PUBLIC_USE_MOCKS=true`) — sem chamadas reais
- Nunca embutir `JWT_SECRET`, R2 ou Strava secrets no app

## API

- JWT Bearer, sessão stateless
- Access TTL curto; refresh com claim `typ=refresh`
- Senhas com BCrypt
- Erros padronizados (`code`, `message`, `traceId`)
- CORS/CSRF: API JSON stateless (CSRF off); restringir origins em produção
- Idempotency-Key em `POST /activities` para evitar duplicatas

## Pendências

- Blacklist/rotação persistida de refresh
- Rate limit na borda (Cloudflare)
- OAuth Strava com PKCE
- Bucket R2 privado + URLs curtas
