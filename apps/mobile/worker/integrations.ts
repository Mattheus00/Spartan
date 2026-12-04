import type { Env } from './env';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function listIntegrations(env: Env, userId: string): Promise<Response> {
  const { results } = await env.DB.prepare(
    'SELECT provider, status, last_synced_at, updated_at FROM integration_connections WHERE user_id = ?',
  )
    .bind(userId)
    .all<{
      provider: string;
      status: string;
      last_synced_at: string | null;
      updated_at: string;
    }>();

  return json({
    items: (results ?? []).map((row) => ({
      provider: row.provider,
      status: row.status,
      lastSyncedAt: row.last_synced_at,
      updatedAt: row.updated_at,
    })),
    configured: {
      strava: Boolean(env.STRAVA_CLIENT_ID && env.STRAVA_CLIENT_SECRET),
      google: Boolean(env.GOOGLE_CLIENT_ID),
      apple: Boolean(env.APPLE_CLIENT_ID),
    },
  });
}

export async function startStravaOAuth(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  if (!env.STRAVA_CLIENT_ID) {
    return json(
      {
        code: 'NOT_CONFIGURED',
        message: 'Strava OAuth ainda não configurado (STRAVA_CLIENT_ID).',
      },
      501,
    );
  }

  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/api/v1/integrations/strava/callback`;
  const state = `${userId}.${crypto.randomUUID()}`;
  const authUrl = new URL('https://www.strava.com/oauth/authorize');
  authUrl.searchParams.set('client_id', env.STRAVA_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('approval_prompt', 'auto');
  authUrl.searchParams.set('scope', 'read,activity:read_all');
  authUrl.searchParams.set('state', state);

  return json({ authorizeUrl: authUrl.toString(), state });
}

export async function stravaCallback(request: Request, env: Env): Promise<Response> {
  if (!env.STRAVA_CLIENT_ID || !env.STRAVA_CLIENT_SECRET) {
    return json({ code: 'NOT_CONFIGURED', message: 'Strava OAuth não configurado.' }, 501);
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state') ?? '';
  const userId = state.split('.')[0];
  if (!code || !userId) {
    return json({ code: 'VALIDATION', message: 'Callback Strava inválido.' }, 400);
  }

  const tokenRes = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.STRAVA_CLIENT_ID,
      client_secret: env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return json({ code: 'OAUTH_FAILED', message: 'Falha ao trocar code Strava.' }, 502);
  }

  const payload = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
  };

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO integration_connections (
      user_id, provider, status, access_token, refresh_token, expires_at, meta_json, created_at, updated_at
    ) VALUES (?, 'STRAVA', 'CONNECTED', ?, ?, ?, '{}', ?, ?)
    ON CONFLICT(user_id, provider) DO UPDATE SET
      status = 'CONNECTED',
      access_token = excluded.access_token,
      refresh_token = excluded.refresh_token,
      expires_at = excluded.expires_at,
      updated_at = excluded.updated_at`,
  )
    .bind(
      userId,
      payload.access_token ?? null,
      payload.refresh_token ?? null,
      payload.expires_at ? new Date(payload.expires_at * 1000).toISOString() : null,
      now,
      now,
    )
    .run();

  return Response.redirect(`${new URL(request.url).origin}/integrations/strava?connected=1`, 302);
}

export async function syncHealth(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as {
    provider?: string;
    activities?: Array<{
      type?: string;
      startedAt?: string;
      endedAt?: string;
      durationSeconds?: number;
      distanceMeters?: number;
      externalId?: string;
    }>;
  };

  const provider = (body.provider || 'HEALTH').toUpperCase();
  const activities = Array.isArray(body.activities) ? body.activities : [];
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO integration_connections (
      user_id, provider, status, meta_json, last_synced_at, created_at, updated_at
    ) VALUES (?, ?, 'CONNECTED', ?, ?, ?, ?)
    ON CONFLICT(user_id, provider) DO UPDATE SET
      status = 'CONNECTED',
      last_synced_at = excluded.last_synced_at,
      updated_at = excluded.updated_at,
      meta_json = excluded.meta_json`,
  )
    .bind(
      userId,
      provider,
      JSON.stringify({ lastBatchSize: activities.length }),
      now,
      now,
      now,
    )
    .run();

  // Importação real fica para a fase de dedupe; por ora só registra sync.
  return json({
    provider,
    imported: 0,
    received: activities.length,
    status: 'CONNECTED',
    lastSyncedAt: now,
    note: 'Endpoint pronto; importação com dedupe entra na próxima etapa.',
  });
}
