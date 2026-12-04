# Integrações

## Estado atual

Telas e store simulam conexão/desconexão:

- Strava
- Apple HealthKit
- Android Health Connect
- RevenueCat / Spartan PRO (paywall mock)

## Quando houver credenciais

| Integração | Necessário |
|---|---|
| Strava | `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, redirect URI |
| HealthKit | Development Build iOS + entitlements |
| Health Connect | Development Build Android |
| RevenueCat | API keys + produtos nas stores |
| R2 mídia | `R2_ACCOUNT_ID`, keys, bucket |

Fluxo alvo: OAuth/SDK no app → tokens no backend → sync de atividades com dedupe + Idempotency-Key.
