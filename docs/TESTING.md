# Testes

## Mobile

```bash
cd apps/mobile
npm run typecheck
npm test
```

Cobertura atual: scoring, offline queue, comments helpers, dedupe de atividades.

## Maestro (E2E smoke)

```bash
maestro test maestro/smoke-welcome.yaml
maestro test maestro/smoke-demo-login.yaml
maestro test maestro/smoke-challenges.yaml
maestro test maestro/smoke-settings.yaml
```

Requer app instalado (`app.spartan.mobile`) / Expo Go com scheme configurado.

## API

```bash
cd api
mvn -q test
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

Smoke manual: login demo → `GET /users/me` com Bearer.
