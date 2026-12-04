# Roadmap

Stack atual: **Expo (mobile/web) + Cloudflare Workers + D1 (+ R2)**.

## Concluído

### Produto mobile
- Fundação Expo + design system + navegação
- Auth e-mail/senha (nuvem), onboarding, Home, Desafios, Check-in, Ranking, Perfil
- Histórico, feed, perfil de terceiros, editar perfil
- Estatísticas/sequências recalculadas a partir das atividades remotas
- Entrar em desafio por código (sem QR), convites, comentários, denúncias, conquistas
- Fila offline + banner; persistência AsyncStorage + SecureStore
- Foto de treino/perfil comprimida e persistida (data URL → D1; R2 em andamento)

### API (Workers / D1)
- Auth register/login/refresh/logout + reset de senha
- Users me/patch/search
- Activities + feed com autor e foto
- Likes/comentários básicos
- Deploy web em `spartan.matheuspcsilva25.workers.dev`

## Em andamento — endurecer a API

### Fase 1 — Fundação produção
- [x] Rotas de mídia R2 (presign/upload/confirm/public) — **bucket R2 ainda a criar**
- [x] Rate limit em rotas de auth
- [x] Logout com invalidação de refresh (+ blacklist de access `jti`)
- [ ] Secrets de produção (`JWT_SECRET` fora de vars públicas)

### Fase 2 — Auth OAuth
- [x] Endpoints Google/Apple (`501` até secrets)
- [x] Strava start/callback no Worker (app abre URL)
- [ ] Ligar secrets + verificação JWKS real

### Fase 3 — Billing & saúde
- [x] RevenueCat webhook + entitlements (`isPro`)
- [x] Endpoint Health sync (+ UI chama API)
- [ ] Import de atividades Strava/Health → D1 com dedupe
- [ ] Development Build nativo HealthKit/Health Connect

### Fase 4 — Qualidade
- [x] Maestro smoke login nuvem (`maestro/smoke-cloud-login.yaml`)
- [ ] E2E em device/build real (treino com foto, convite)
- [ ] Observabilidade (logs estruturados, alertas de 5xx)
- [ ] Hardening CORS / tamanho de payload / validação estrita

## Fora de escopo imediato
- Spring Boot / JPA (substituído por Workers + D1)
- Paywall com cobrança real sem contas das lojas
