# Spartan API

Monólito modular Spring Boot 21 — stubs JWT + contratos `/api/v1`.

## Rodar local (H2, sem Postgres)

```bash
cd api
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

No Windows (PowerShell):

```powershell
cd api
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

Health: `GET http://localhost:8080/api/v1/health`

Login demo:

```json
POST /api/v1/auth/login
{ "email": "matheus@spartan.app", "password": "Spartan123" }
```

## Variáveis

| Variável | Descrição |
|---|---|
| `PORT` | Porta HTTP (padrão 8080) |
| `DATABASE_URL` | JDBC Postgres |
| `JWT_SECRET` | Segredo HS256 (≥32 chars em prod) |
| `R2_*` | Credenciais Cloudflare R2 (mídia) |

## Escopo atual

- JWT access/refresh com rotação básica
- Users / activities / feed / challenges / media (in-memory + Flyway schema)
- Persistência JPA real e OAuth Strava ficam para a próxima iteração com credenciais
