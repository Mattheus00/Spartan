# Maestro E2E — Spartan

Fluxos smoke para validação mobile.

## Pré-requisitos

- [Maestro CLI](https://maestro.mobile.dev/)
- App instalado (Expo Dev Client / build) com `appId: app.spartan.mobile`

## Executar

```bash
maestro test maestro/smoke-welcome.yaml
maestro test maestro/smoke-demo-login.yaml
maestro test maestro/smoke-cloud-login.yaml
```

`smoke-cloud-login.yaml` usa login na nuvem (ajuste e-mail/senha de teste no arquivo). Os fluxos podem precisar de ajuste fino nos seletores (Expo Go vs build nativo).
