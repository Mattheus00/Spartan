# API Contracts (inicial)

Base: `/api/v1`

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/password/forgot`
- `POST /auth/password/reset`

## Users

- `GET /users/me`
- `PATCH /users/me`
- `GET /users/{id}`
- `GET /users/search`

## Activities / Feed

- `GET /activities`
- `POST /activities` (Idempotency-Key)
- `GET /feed`
- `POST /posts/{id}/likes`
- `POST /posts/{id}/comments`

## Challenges

- `GET /challenges`
- `POST /challenges`
- `GET /challenges/{id}`
- `GET /challenges/{id}/leaderboard`
- `POST /challenges/{id}/invites`

## Media

- `POST /media/presigned-upload`
- `POST /media/{id}/confirm`

Erro padrão:

```json
{
  "code": "ACTIVITY_ALREADY_REGISTERED",
  "message": "Esta atividade já foi registrada.",
  "details": {},
  "traceId": "request-identifier"
}
```
