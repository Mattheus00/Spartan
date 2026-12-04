import type { Env } from './env';

type MediaRow = {
  id: string;
  user_id: string;
  object_key: string;
  content_type: string;
  status: string;
  public_url: string | null;
  bytes: number | null;
  created_at: string;
  confirmed_at: string | null;
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function publicMediaUrl(request: Request, mediaId: string): string {
  const url = new URL(request.url);
  return `${url.origin}/api/v1/media/public/${mediaId}`;
}

export async function createPresignedUpload(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  if (!env.MEDIA) {
    return json(
      {
        code: 'MEDIA_NOT_CONFIGURED',
        message: 'R2 ainda não está configurado neste ambiente.',
      },
      503,
    );
  }

  const body = await request.json().catch(() => ({})) as {
    contentType?: string;
    filename?: string;
  };
  const contentType = (body.contentType || 'image/jpeg').toLowerCase();
  if (!contentType.startsWith('image/')) {
    return json({ code: 'VALIDATION', message: 'Apenas imagens são aceitas.' }, 400);
  }

  const mediaId = crypto.randomUUID();
  const safeName = (body.filename || 'upload.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectKey = `users/${userId}/${mediaId}-${safeName}`;
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const origin = new URL(request.url).origin;

  await env.DB.prepare(
    `INSERT INTO media_objects (id, user_id, object_key, content_type, status, public_url, created_at)
     VALUES (?, ?, ?, ?, 'PENDING', ?, ?)`,
  )
    .bind(mediaId, userId, objectKey, contentType, publicMediaUrl(request, mediaId), now)
    .run();

  return json({
    mediaId,
    objectKey,
    uploadUrl: `${origin}/api/v1/media/${mediaId}/content`,
    expiresAt,
    headers: {
      'Content-Type': contentType,
    },
  });
}

export async function putMediaContent(
  request: Request,
  env: Env,
  userId: string,
  mediaId: string,
): Promise<Response> {
  if (!env.MEDIA) {
    return json(
      { code: 'MEDIA_NOT_CONFIGURED', message: 'R2 ainda não está configurado.' },
      503,
    );
  }

  const row = await env.DB.prepare('SELECT * FROM media_objects WHERE id = ?')
    .bind(mediaId)
    .first<MediaRow>();
  if (!row || row.user_id !== userId) {
    return json({ code: 'NOT_FOUND', message: 'Mídia não encontrada.' }, 404);
  }
  if (row.status === 'CONFIRMED') {
    return json({ code: 'CONFLICT', message: 'Mídia já confirmada.' }, 409);
  }

  const contentType = request.headers.get('content-type') || row.content_type;
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength === 0) {
    return json({ code: 'VALIDATION', message: 'Corpo vazio.' }, 400);
  }
  if (buffer.byteLength > 2_500_000) {
    return json({ code: 'VALIDATION', message: 'Arquivo maior que 2.5MB.' }, 400);
  }

  await env.MEDIA.put(row.object_key, buffer, {
    httpMetadata: { contentType },
  });

  await env.DB.prepare(
    `UPDATE media_objects SET content_type = ?, bytes = ?, status = 'UPLOADED' WHERE id = ?`,
  )
    .bind(contentType, buffer.byteLength, mediaId)
    .run();

  return new Response(null, { status: 204 });
}

export async function confirmMedia(
  env: Env,
  userId: string,
  mediaId: string,
): Promise<Response> {
  const row = await env.DB.prepare('SELECT * FROM media_objects WHERE id = ?')
    .bind(mediaId)
    .first<MediaRow>();
  if (!row || row.user_id !== userId) {
    return json({ code: 'NOT_FOUND', message: 'Mídia não encontrada.' }, 404);
  }

  if (env.MEDIA) {
    const obj = await env.MEDIA.head(row.object_key);
    if (!obj) {
      return json({ code: 'VALIDATION', message: 'Upload ainda não recebido.' }, 400);
    }
  } else if (row.status === 'PENDING') {
    return json(
      { code: 'MEDIA_NOT_CONFIGURED', message: 'R2 ainda não está configurado.' },
      503,
    );
  }

  const confirmedAt = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE media_objects SET status = 'CONFIRMED', confirmed_at = ? WHERE id = ?`,
  )
    .bind(confirmedAt, mediaId)
    .run();

  return json({
    mediaId,
    status: 'CONFIRMED',
    url: row.public_url,
  });
}

export async function getPublicMedia(
  env: Env,
  mediaId: string,
): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT * FROM media_objects WHERE id = ? AND status IN ('UPLOADED', 'CONFIRMED')`,
  )
    .bind(mediaId)
    .first<MediaRow>();
  if (!row || !env.MEDIA) {
    return json({ code: 'NOT_FOUND', message: 'Mídia não encontrada.' }, 404);
  }

  const obj = await env.MEDIA.get(row.object_key);
  if (!obj) {
    return json({ code: 'NOT_FOUND', message: 'Objeto ausente no R2.' }, 404);
  }

  const headers = new Headers();
  headers.set('Content-Type', row.content_type || 'application/octet-stream');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(obj.body, { status: 200, headers });
}
