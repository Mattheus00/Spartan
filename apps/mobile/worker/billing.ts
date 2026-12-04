import type { Env } from './env';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function getEntitlements(env: Env, userId: string): Promise<Response> {
  const row = await env.DB.prepare(
    'SELECT is_pro, product_id, expires_at, updated_at FROM billing_entitlements WHERE user_id = ?',
  )
    .bind(userId)
    .first<{
      is_pro: number;
      product_id: string | null;
      expires_at: string | null;
      updated_at: string;
    }>();

  const user = await env.DB.prepare('SELECT is_pro FROM users WHERE id = ?')
    .bind(userId)
    .first<{ is_pro: number }>();

  return json({
    isPro: Boolean(row?.is_pro ?? user?.is_pro ?? 0),
    productId: row?.product_id ?? null,
    expiresAt: row?.expires_at ?? null,
    updatedAt: row?.updated_at ?? null,
  });
}

export async function revenueCatWebhook(
  request: Request,
  env: Env,
): Promise<Response> {
  if (env.REVENUECAT_WEBHOOK_SECRET) {
    const secret = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
    if (secret !== env.REVENUECAT_WEBHOOK_SECRET) {
      return json({ code: 'UNAUTHORIZED', message: 'Webhook secret inválido.' }, 401);
    }
  }

  const body = (await request.json().catch(() => ({}))) as {
    event?: {
      type?: string;
      app_user_id?: string;
      product_id?: string;
      expiration_at_ms?: number;
    };
  };

  const userId = body.event?.app_user_id;
  if (!userId) {
    return json({ code: 'VALIDATION', message: 'app_user_id ausente.' }, 400);
  }

  const type = (body.event?.type || '').toUpperCase();
  const isPro = !/EXPIR|CANCEL|BILLING_ISSUE/.test(type);
  const expiresAt = body.event?.expiration_at_ms
    ? new Date(body.event.expiration_at_ms).toISOString()
    : null;
  const now = new Date().toISOString();

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO billing_entitlements (user_id, is_pro, product_id, expires_at, raw_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         is_pro = excluded.is_pro,
         product_id = excluded.product_id,
         expires_at = excluded.expires_at,
         raw_json = excluded.raw_json,
         updated_at = excluded.updated_at`,
    ).bind(
      userId,
      isPro ? 1 : 0,
      body.event?.product_id ?? null,
      expiresAt,
      JSON.stringify(body),
      now,
    ),
    env.DB.prepare('UPDATE users SET is_pro = ? WHERE id = ?').bind(isPro ? 1 : 0, userId),
  ]);

  return json({ status: 'ok' });
}
