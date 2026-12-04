# SPARTAN

Fitness social mobile — **Built by discipline.**

## Estrutura

```text
apps/mobile   # App Expo (React Native + TypeScript)
api/          # Spring Boot 21 (JWT + contratos /api/v1)
maestro/      # Fluxos E2E smoke
docs/         # Produto, arquitetura, contratos, roadmap
```

## App mobile

```bash
cd apps/mobile
npm install
npm start
```

Demo:

- E-mail: `matheus@spartan.app`
- Senha: `Spartan123`
- Ou **Entrar no modo demonstração**

Com API local: copie `.env.example` → `apps/mobile/.env`, defina `EXPO_PUBLIC_USE_MOCKS=false`.

## API

```bash
cd api
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

Detalhes em `api/README.md`.

## Qualidade

```bash
cd apps/mobile && npm run typecheck && npm test
maestro test maestro/smoke-demo-login.yaml
```
