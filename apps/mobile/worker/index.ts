/**
 * Spartan Workers API — /api/v1 over D1 (+ R2 opcional).
 * Static assets (Expo web) are served by Wrangler; only /api/* hits this worker.
 */

import type { Env } from './env';
import { revenueCatWebhook, getEntitlements } from './billing';
import {
  listIntegrations,
  startStravaOAuth,
  stravaCallback,
  syncHealth,
} from './integrations';
import {
  confirmMedia,
  createPresignedUpload,
  getPublicMedia,
  putMediaContent,
} from './media';
import { oauthApple, oauthGoogle } from './oauth';
import { clientKey, rateLimit } from './rateLimit';

export type { Env };

type UserRow = {
  id: string;
  email: string;
  username: string;
  display_name: string;
  password_hash: string;
  bio: string | null;
  avatar_url: string | null;
  is_private: number;
  is_pro: number;
  xp: number;
  has_completed_onboarding: number;
  favorite_sports: string;
  created_at: string;
};

const ACCESS_TTL_SEC = 60 * 60; // 1h
const REFRESH_TTL_SEC = 60 * 60 * 24 * 30; // 30d

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return cors(new Response(null, { status: 204 }));
    }

    if (!url.pathname.startsWith('/api/')) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return cors(json({ code: 'NOT_FOUND', message: 'Not found' }, 404));
    }

    try {
      const response = await route(request, env, url);
      return cors(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro interno';
      console.error(JSON.stringify({ level: 'error', message, path: url.pathname }));
      return cors(json({ code: 'INTERNAL', message: 'Erro interno' }, 500));
    }
  },
};

async function route(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  // Strip /api/v1 prefix
  const api = path.startsWith('/api/v1') ? path.slice('/api/v1'.length) || '/' : path;

  // Auth (com rate limit)
  if (method === 'POST' && api === '/auth/register') {
    const limited = enforceAuthRateLimit(request);
    if (limited) return limited;
    return register(request, env);
  }
  if (method === 'POST' && api === '/auth/login') {
    const limited = enforceAuthRateLimit(request);
    if (limited) return limited;
    return login(request, env);
  }
  if (method === 'POST' && api === '/auth/refresh') return refresh(request, env);
  if (method === 'POST' && api === '/auth/logout') return logout(request, env);
  if (method === 'POST' && api === '/auth/password/forgot') return forgot(request);
  if (method === 'POST' && api === '/auth/password/reset') {
    const limited = enforceAuthRateLimit(request);
    if (limited) return limited;
    return resetPassword(request, env);
  }
  if (method === 'POST' && api === '/auth/oauth/google') return oauthGoogle(request, env, tokensFor);
  if (method === 'POST' && api === '/auth/oauth/apple') return oauthApple(request, env, tokensFor);

  // Público
  if (method === 'GET' && api.startsWith('/media/public/')) {
    return getPublicMedia(env, api.slice('/media/public/'.length));
  }
  if (method === 'GET' && api === '/integrations/strava/callback') {
    return stravaCallback(request, env);
  }
  if (method === 'POST' && api === '/billing/revenuecat-webhook') {
    return revenueCatWebhook(request, env);
  }

  const userId = await requireUser(request, env);
  if (userId instanceof Response) return userId;

  if (method === 'GET' && api === '/users/me') return getMe(env, userId);
  if (method === 'PATCH' && api === '/users/me') return patchMe(request, env, userId);
  if (method === 'GET' && api.startsWith('/users/search')) {
    return searchUsers(env, url.searchParams.get('q') ?? '');
  }
  if (method === 'GET' && api.startsWith('/users/')) {
    const id = api.slice('/users/'.length);
    if (id && !id.includes('/')) return getUserById(env, id);
  }

  if (method === 'GET' && api === '/activities') return listActivities(env, userId);
  if (method === 'POST' && api === '/activities') return createActivity(request, env, userId);
  if (method === 'GET' && api === '/feed') return getFeed(env, userId);

  if (method === 'POST' && api === '/media/presigned-upload') {
    return createPresignedUpload(request, env, userId);
  }
  const mediaContent = api.match(/^\/media\/([^/]+)\/content$/);
  if (method === 'PUT' && mediaContent) {
    return putMediaContent(request, env, userId, mediaContent[1]);
  }
  const mediaConfirm = api.match(/^\/media\/([^/]+)\/confirm$/);
  if (method === 'POST' && mediaConfirm) {
    return confirmMedia(env, userId, mediaConfirm[1]);
  }

  if (method === 'GET' && api === '/integrations') return listIntegrations(env, userId);
  if (method === 'POST' && api === '/integrations/strava/start') {
    return startStravaOAuth(request, env, userId);
  }
  if (method === 'POST' && api === '/integrations/health/sync') {
    return syncHealth(request, env, userId);
  }

  if (method === 'GET' && api === '/billing/entitlements') {
    return getEntitlements(env, userId);
  }

  const likeMatch = api.match(/^\/posts\/([^/]+)\/likes$/);
  if (method === 'POST' && likeMatch) return likePost(env, userId, likeMatch[1]);

  const commentMatch = api.match(/^\/posts\/([^/]+)\/comments$/);
  if (method === 'POST' && commentMatch) {
    return commentPost(request, env, userId, commentMatch[1]);
  }

  return json({ code: 'NOT_FOUND', message: `Rota não encontrada: ${method} ${path}` }, 404);
}

function enforceAuthRateLimit(request: Request): Response | null {
  const result = rateLimit(clientKey(request, 'auth'), 30, 60_000);
  if (result.ok) return null;
  return json(
    { code: 'RATE_LIMITED', message: 'Muitas tentativas. Aguarde e tente de novo.' },
    429,
    { 'Retry-After': String(result.retryAfterSec) },
  );
}

/* ── Auth ─────────────────────────────────────────────────────────────── */

async function register(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{
    name?: string;
    username?: string;
    email?: string;
    password?: string;
  }>(request);

  const name = (body.name ?? '').trim();
  const username = (body.username ?? '').trim().toLowerCase();
  const email = (body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '').replace(/^\s+|\s+$/g, '');

  if (!name || !username || !email.includes('@') || !isStrongPassword(password)) {
    return json(
      {
        code: 'VALIDATION',
        message:
          'Preencha todos os campos. A senha deve ter ao menos 8 caracteres, uma letra maiúscula e um número.',
      },
      400,
    );
  }

  const existingEmail = await env.DB.prepare('SELECT id FROM users WHERE email = ?')
    .bind(email)
    .first();
  if (existingEmail) {
    return json({ code: 'EMAIL_IN_USE', message: 'Este e-mail já está cadastrado.' }, 409);
  }

  const existingUsername = await env.DB.prepare('SELECT id FROM users WHERE username = ?')
    .bind(username)
    .first();
  if (existingUsername) {
    return json(
      { code: 'USERNAME_IN_USE', message: 'Este nome de usuário já está em uso.' },
      409,
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  await env.DB.prepare(
    `INSERT INTO users (
      id, email, username, display_name, password_hash, bio,
      is_private, is_pro, xp, has_completed_onboarding, favorite_sports, created_at
    ) VALUES (?, ?, ?, ?, ?, '', 0, 0, 0, 0, '[]', ?)`,
  )
    .bind(id, email, username, name, passwordHash, now)
    .run();

  const user = await mustGetUser(env, id);
  return json(await tokensFor(env, user), 201);
}

async function login(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ email?: string; password?: string }>(request);
  const email = (body.email ?? '').trim().toLowerCase();
  // Não dar trim agressivo demais na senha: só remove quebras/espaços nas pontas.
  const password = String(body.password ?? '').replace(/^\s+|\s+$/g, '');

  if (!email || !password) {
    return json(
      { code: 'VALIDATION', message: 'Informe e-mail e senha.' },
      400,
    );
  }

  const user = await env.DB.prepare('SELECT * FROM users WHERE lower(email) = ?')
    .bind(email)
    .first<UserRow>();

  if (!user) {
    return json(
      { code: 'UNAUTHORIZED', message: 'E-mail ou senha incorretos.' },
      401,
    );
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return json(
      { code: 'UNAUTHORIZED', message: 'E-mail ou senha incorretos.' },
      401,
    );
  }

  return json(await tokensFor(env, user));
}

async function refresh(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ refreshToken?: string }>(request);
  const token = (body.refreshToken ?? '').trim();
  if (!token) {
    return json({ code: 'UNAUTHORIZED', message: 'Refresh token inválido.' }, 401);
  }

  const row = await env.DB.prepare(
    'SELECT user_id, expires_at FROM refresh_tokens WHERE token = ?',
  )
    .bind(token)
    .first<{ user_id: string; expires_at: string }>();

  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    if (row) {
      await env.DB.prepare('DELETE FROM refresh_tokens WHERE token = ?').bind(token).run();
    }
    return json({ code: 'UNAUTHORIZED', message: 'Refresh token inválido.' }, 401);
  }

  await env.DB.prepare('DELETE FROM refresh_tokens WHERE token = ?').bind(token).run();
  const user = await mustGetUser(env, row.user_id);
  return json(await tokensFor(env, user));
}

async function logout(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ refreshToken?: string }>(request);
  const refreshToken = (body.refreshToken ?? '').trim();
  if (refreshToken) {
    await env.DB.prepare('DELETE FROM refresh_tokens WHERE token = ?')
      .bind(refreshToken)
      .run();
  }

  const header = request.headers.get('Authorization') ?? '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (match) {
    try {
      const claims = await verifyAccessToken(match[1], env.JWT_SECRET);
      if (claims.jti) {
        await env.DB.prepare(
          `INSERT OR REPLACE INTO revoked_access_tokens (jti, user_id, expires_at)
           VALUES (?, ?, ?)`,
        )
          .bind(
            claims.jti,
            claims.sub,
            new Date(claims.exp * 1000).toISOString(),
          )
          .run();
      }
    } catch {
      // Token já inválido — logout local segue.
    }
  }

  return new Response(null, { status: 204 });
}

async function forgot(request: Request): Promise<Response> {
  const body = await readJson<{ email?: string }>(request);
  const email = (body.email ?? '').trim().toLowerCase();
  return json({
    status: 'ACCEPTED',
    message: 'Se o e-mail existir, use a redefinição de senha.',
    email,
  });
}

async function resetPassword(request: Request, env: Env): Promise<Response> {
  const body = await readJson<{ email?: string; newPassword?: string }>(request);
  const email = (body.email ?? '').trim().toLowerCase();
  const newPassword = String(body.newPassword ?? '').replace(/^\s+|\s+$/g, '');

  if (!email.includes('@') || !isStrongPassword(newPassword)) {
    return json(
      {
        code: 'VALIDATION',
        message:
          'Informe um e-mail válido e uma senha com 8+ caracteres, uma maiúscula e um número.',
      },
      400,
    );
  }

  const user = await env.DB.prepare('SELECT id FROM users WHERE lower(email) = ?')
    .bind(email)
    .first<{ id: string }>();

  // Resposta uniforme para não vazar existência do e-mail.
  if (!user) {
    return json({
      status: 'ACCEPTED',
      message: 'Se o e-mail existir, a senha foi atualizada.',
    });
  }

  const passwordHash = await hashPassword(newPassword);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
      .bind(passwordHash, user.id),
    env.DB.prepare('DELETE FROM refresh_tokens WHERE user_id = ?').bind(user.id),
  ]);

  return json({
    status: 'ACCEPTED',
    message: 'Senha atualizada. Entre com a nova senha.',
  });
}

/* ── Users ────────────────────────────────────────────────────────────── */

async function getMe(env: Env, userId: string): Promise<Response> {
  const user = await mustGetUser(env, userId);
  return json(publicUser(user));
}

async function patchMe(request: Request, env: Env, userId: string): Promise<Response> {
  const body = await readJson<{
    displayName?: string;
    bio?: string;
    isPrivate?: boolean;
    username?: string;
    favoriteSports?: string[];
    hasCompletedOnboarding?: boolean;
    avatarUrl?: string | null;
  }>(request);

  const current = await mustGetUser(env, userId);
  const displayName = body.displayName?.trim() || current.display_name;
  const bio = body.bio !== undefined ? body.bio : (current.bio ?? '');
  const isPrivate =
    body.isPrivate !== undefined ? (body.isPrivate ? 1 : 0) : current.is_private;
  const username = body.username?.trim().toLowerCase() || current.username;
  const favoriteSports =
    body.favoriteSports !== undefined
      ? JSON.stringify(body.favoriteSports)
      : current.favorite_sports;
  const onboarding =
    body.hasCompletedOnboarding !== undefined
      ? body.hasCompletedOnboarding
        ? 1
        : 0
      : current.has_completed_onboarding;
  const avatarUrl =
    body.avatarUrl === undefined
      ? current.avatar_url
      : body.avatarUrl === null || body.avatarUrl === ''
        ? null
        : sanitizePhotoUrl(body.avatarUrl);

  if (username !== current.username) {
    const taken = await env.DB.prepare('SELECT id FROM users WHERE username = ? AND id != ?')
      .bind(username, userId)
      .first();
    if (taken) {
      return json(
        { code: 'USERNAME_IN_USE', message: 'Este nome de usuário já está em uso.' },
        409,
      );
    }
  }

  await env.DB.prepare(
    `UPDATE users SET display_name = ?, bio = ?, is_private = ?, username = ?,
      favorite_sports = ?, has_completed_onboarding = ?, avatar_url = ? WHERE id = ?`,
  )
    .bind(
      displayName,
      bio,
      isPrivate,
      username,
      favoriteSports,
      onboarding,
      avatarUrl,
      userId,
    )
    .run();

  return json(publicUser(await mustGetUser(env, userId)));
}

async function getUserById(env: Env, id: string): Promise<Response> {
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<UserRow>();
  if (!user) return json({ code: 'NOT_FOUND', message: 'Usuário não encontrado.' }, 404);
  return json(publicUser(user));
}

async function searchUsers(env: Env, q: string): Promise<Response> {
  const query = q.trim().toLowerCase();
  if (!query) return json([]);
  const like = `%${query}%`;
  const { results } = await env.DB.prepare(
    `SELECT * FROM users WHERE lower(username) LIKE ? OR lower(display_name) LIKE ?
     LIMIT 20`,
  )
    .bind(like, like)
    .all<UserRow>();
  return json((results ?? []).map(publicUser));
}

/* ── Activities & feed ────────────────────────────────────────────────── */

async function listActivities(env: Env, userId: string): Promise<Response> {
  const { results } = await env.DB.prepare(
    'SELECT * FROM activities WHERE user_id = ? ORDER BY started_at DESC LIMIT 100',
  )
    .bind(userId)
    .all();
  return json((results ?? []).map(mapActivity));
}

async function createActivity(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  const idempotencyKey = request.headers.get('Idempotency-Key')?.trim() || null;
  if (idempotencyKey) {
    const existing = await env.DB.prepare(
      'SELECT * FROM activities WHERE idempotency_key = ?',
    )
      .bind(idempotencyKey)
      .first<Record<string, unknown>>();
    if (existing) {
      return json(mapActivity(existing), 200);
    }
  }

  const body = await readJson<{
    type?: string;
    source?: string;
    startedAt?: string;
    endedAt?: string;
    durationSeconds?: number;
    distanceMeters?: number;
    description?: string;
    visibility?: string;
    photoUrl?: string;
  }>(request);

  const rawPhoto = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
  const photoUrl = sanitizePhotoUrl(body.photoUrl);
  if (rawPhoto && !photoUrl) {
    return json(
      {
        code: 'VALIDATION',
        message: 'Foto inválida ou muito grande. Use uma imagem menor.',
      },
      400,
    );
  }
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const activity = {
    id,
    user_id: userId,
    type: body.type ?? 'OTHER',
    source: body.source ?? 'MANUAL',
    status: 'VALIDATED',
    started_at: body.startedAt ?? now,
    ended_at: body.endedAt ?? now,
    duration_seconds: body.durationSeconds ?? 0,
    distance_meters: body.distanceMeters ?? 0,
    description: body.description ?? '',
    visibility: body.visibility ?? 'FRIENDS',
    photo_url: photoUrl,
    idempotency_key: idempotencyKey,
    created_at: now,
  };

  const postId = crypto.randomUUID();

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO activities (
        id, user_id, type, source, status, started_at, ended_at,
        duration_seconds, distance_meters, description, visibility, photo_url, idempotency_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      activity.id,
      activity.user_id,
      activity.type,
      activity.source,
      activity.status,
      activity.started_at,
      activity.ended_at,
      activity.duration_seconds,
      activity.distance_meters,
      activity.description,
      activity.visibility,
      activity.photo_url,
      activity.idempotency_key,
      activity.created_at,
    ),
    env.DB.prepare(
      `INSERT INTO posts (id, activity_id, author_id, body, visibility, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(postId, id, userId, activity.description, activity.visibility, now),
    env.DB.prepare('UPDATE users SET xp = xp + 50 WHERE id = ?').bind(userId),
  ]);

  return json(mapActivity(activity), 201);
}

async function getFeed(env: Env, userId: string): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.activity_id, p.author_id, p.body, p.created_at,
      u.display_name AS author_display_name,
      u.username AS author_username,
      u.avatar_url AS author_avatar_url,
      a.type AS activity_type,
      a.duration_seconds AS duration_seconds,
      a.distance_meters AS distance_meters,
      a.photo_url AS photo_url,
      (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM post_likes pl2 WHERE pl2.post_id = p.id AND pl2.user_id = ?) AS liked_by_me
     FROM posts p
     LEFT JOIN users u ON u.id = p.author_id
     LEFT JOIN activities a ON a.id = p.activity_id
     ORDER BY p.created_at DESC
     LIMIT 50`,
  )
    .bind(userId)
    .all<{
      id: string;
      activity_id: string | null;
      author_id: string;
      body: string;
      created_at: string;
      author_display_name: string | null;
      author_username: string | null;
      author_avatar_url: string | null;
      activity_type: string | null;
      duration_seconds: number | null;
      distance_meters: number | null;
      photo_url: string | null;
      likes_count: number;
      comments_count: number;
      liked_by_me: number;
    }>();

  return json(
    (results ?? []).map((p) => ({
      id: p.id,
      activityId: p.activity_id,
      authorId: p.author_id,
      displayName: p.author_display_name || 'Atleta',
      username: p.author_username || 'atleta',
      avatarUrl: p.author_avatar_url || undefined,
      body: p.body,
      activityType: p.activity_type,
      durationSeconds: p.duration_seconds,
      distanceMeters: p.distance_meters,
      photoUrl: p.photo_url || undefined,
      likesCount: Number(p.likes_count ?? 0),
      commentsCount: Number(p.comments_count ?? 0),
      likedByMe: Boolean(p.liked_by_me),
      createdAt: p.created_at,
    })),
  );
}

async function likePost(env: Env, userId: string, postId: string): Promise<Response> {
  const post = await env.DB.prepare('SELECT id FROM posts WHERE id = ?').bind(postId).first();
  if (!post) return json({ code: 'NOT_FOUND', message: 'Post não encontrado.' }, 404);

  await env.DB.prepare(
    `INSERT OR IGNORE INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, ?)`,
  )
    .bind(postId, userId, new Date().toISOString())
    .run();

  const count = await env.DB.prepare(
    'SELECT COUNT(*) AS c FROM post_likes WHERE post_id = ?',
  )
    .bind(postId)
    .first<{ c: number }>();

  return json({
    postId,
    liked: true,
    likesCount: Number(count?.c ?? 0),
  });
}

async function commentPost(
  request: Request,
  env: Env,
  userId: string,
  postId: string,
): Promise<Response> {
  const post = await env.DB.prepare('SELECT id FROM posts WHERE id = ?').bind(postId).first();
  if (!post) return json({ code: 'NOT_FOUND', message: 'Post não encontrado.' }, 404);

  const body = await readJson<{ body?: string }>(request);
  const text = (body.body ?? '').trim();
  if (!text) {
    return json({ code: 'VALIDATION', message: 'Comentário vazio.' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO post_comments (id, post_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?)`,
  )
    .bind(id, postId, userId, text, createdAt)
    .run();

  return json(
    {
      id,
      postId,
      authorId: userId,
      body: text,
      createdAt,
    },
    201,
  );
}

/* ── Auth helpers ─────────────────────────────────────────────────────── */

async function requireUser(request: Request, env: Env): Promise<string | Response> {
  const header = request.headers.get('Authorization') ?? '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return json({ code: 'UNAUTHORIZED', message: 'Token ausente.' }, 401);
  }
  try {
    const payload = await verifyAccessToken(match[1], env.JWT_SECRET);
    if (payload.jti) {
      const revoked = await env.DB.prepare(
        'SELECT jti FROM revoked_access_tokens WHERE jti = ?',
      )
        .bind(payload.jti)
        .first();
      if (revoked) {
        return json({ code: 'UNAUTHORIZED', message: 'Token revogado.' }, 401);
      }
    }
    return payload.sub;
  } catch {
    return json({ code: 'UNAUTHORIZED', message: 'Token inválido ou expirado.' }, 401);
  }
}

async function tokensFor(env: Env, user: UserRow) {
  const accessToken = await signAccessToken(user.id, user.email, env.JWT_SECRET);
  const refreshToken = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, '');
  const expiresAt = new Date(Date.now() + REFRESH_TTL_SEC * 1000).toISOString();

  await env.DB.prepare(
    'INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)',
  )
    .bind(refreshToken, user.id, expiresAt)
    .run();

  return {
    accessToken,
    refreshToken,
    tokenType: 'Bearer',
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.display_name,
      isPro: Boolean(user.is_pro),
      xp: user.xp,
      hasCompletedOnboarding: Boolean(user.has_completed_onboarding),
    },
  };
}

async function mustGetUser(env: Env, id: string): Promise<UserRow> {
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<UserRow>();
  if (!user) throw new Error('Usuário não encontrado');
  return user;
}

function publicUser(user: UserRow) {
  let favoriteSports: string[] = [];
  try {
    favoriteSports = JSON.parse(user.favorite_sports || '[]');
  } catch {
    favoriteSports = [];
  }
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.display_name,
    bio: user.bio ?? '',
    avatarUrl: user.avatar_url || undefined,
    isPrivate: Boolean(user.is_private),
    isPro: Boolean(user.is_pro),
    xp: user.xp,
    hasCompletedOnboarding: Boolean(user.has_completed_onboarding),
    favoriteSports,
    createdAt: user.created_at,
  };
}

function mapActivity(row: Record<string, unknown>) {
  return {
    id: row.id,
    userId: row.user_id ?? row.userId,
    type: row.type,
    source: row.source,
    status: row.status,
    startedAt: row.started_at ?? row.startedAt,
    endedAt: row.ended_at ?? row.endedAt,
    durationSeconds: row.duration_seconds ?? row.durationSeconds,
    distanceMeters: row.distance_meters ?? row.distanceMeters ?? 0,
    description: row.description ?? '',
    visibility: row.visibility,
    photoUrl: (row.photo_url ?? row.photoUrl ?? undefined) as string | undefined,
    createdAt: row.created_at ?? row.createdAt,
  };
}

/** Aceita data URL ou https; rejeita blob/file e payloads enormes. */
function sanitizePhotoUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('blob:') || trimmed.startsWith('file:')) return null;
  // D1 aguenta ~1MB/linha; mantém margem segura após compressão no client.
  if (trimmed.length > 900_000) return null;
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return null;
}

/* ── Crypto ───────────────────────────────────────────────────────────── */

function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomUUID().replace(/-/g, '');
  const derived = await pbkdf2(password, salt);
  return `${salt}:${derived}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const sep = stored.indexOf(':');
  if (sep <= 0 || sep === stored.length - 1) return false;
  const salt = stored.slice(0, sep);
  const hash = stored.slice(sep + 1);
  if (!salt || !hash) return false;
  const derived = await pbkdf2(password, salt);
  return timingSafeEqual(derived, hash);
}

async function pbkdf2(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100_000, hash: 'SHA-256' },
    key,
    256,
  );
  return bufferToHex(bits);
}

async function signAccessToken(sub: string, email: string, secret: string): Promise<string> {
  const header = b64urlJson({ alg: 'HS256', typ: 'JWT' });
  const now = Math.floor(Date.now() / 1000);
  const payload = b64urlJson({
    sub,
    email,
    typ: 'access',
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ACCESS_TTL_SEC,
  });
  const data = `${header}.${payload}`;
  const sig = await hmacSign(data, secret);
  return `${data}.${sig}`;
}

async function verifyAccessToken(
  token: string,
  secret: string,
): Promise<{ sub: string; email: string; jti?: string; exp: number }> {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('bad token');
  const [header, payload, sig] = parts;
  const expected = await hmacSign(`${header}.${payload}`, secret);
  if (!timingSafeEqual(sig, expected)) throw new Error('bad sig');
  const claims = JSON.parse(b64urlDecode(payload)) as {
    sub: string;
    email: string;
    typ?: string;
    jti?: string;
    exp?: number;
  };
  if (claims.typ !== 'access') throw new Error('bad typ');
  if (!claims.exp || claims.exp * 1000 < Date.now()) throw new Error('expired');
  return { sub: claims.sub, email: claims.email, jti: claims.jti, exp: claims.exp };
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return b64url(sig);
}

function b64urlJson(value: unknown): string {
  return b64url(new TextEncoder().encode(JSON.stringify(value)));
}

function b64url(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  return atob(padded + pad);
}

function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

/* ── HTTP helpers ─────────────────────────────────────────────────────── */

async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    return {} as T;
  }
}

function json(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function cors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, Idempotency-Key',
  );
  headers.set('Access-Control-Max-Age', '86400');
  return new Response(response.body, { status: response.status, headers });
}
