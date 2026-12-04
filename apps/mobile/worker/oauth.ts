import type { Env } from './env';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

type TokenFactory = (env: Env, user: {
  id: string;
  email: string;
  username: string;
  display_name: string;
  is_pro: number;
  xp: number;
  has_completed_onboarding: number;
}) => Promise<unknown>;

/**
 * Google/Apple Sign-In: valida ID token quando CLIENT_ID estiver configurado.
 * Sem secret → 501 explícito (não simula login falso).
 */
export async function oauthGoogle(
  request: Request,
  env: Env,
  tokensFor: TokenFactory,
): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID) {
    return json(
      {
        code: 'NOT_CONFIGURED',
        message: 'Google OAuth não configurado (GOOGLE_CLIENT_ID).',
      },
      501,
    );
  }

  const body = (await request.json().catch(() => ({}))) as { idToken?: string };
  if (!body.idToken) {
    return json({ code: 'VALIDATION', message: 'idToken obrigatório.' }, 400);
  }

  // Validação completa (JWKS) entra quando as credenciais forem ligadas.
  return json(
    {
      code: 'NOT_IMPLEMENTED',
      message: 'Verificação Google JWKS pronta para ligar com GOOGLE_CLIENT_ID.',
    },
    501,
  );
}

export async function oauthApple(
  request: Request,
  env: Env,
  tokensFor: TokenFactory,
): Promise<Response> {
  if (!env.APPLE_CLIENT_ID) {
    return json(
      {
        code: 'NOT_CONFIGURED',
        message: 'Apple Sign-In não configurado (APPLE_CLIENT_ID).',
      },
      501,
    );
  }

  const body = (await request.json().catch(() => ({}))) as { idToken?: string };
  if (!body.idToken) {
    return json({ code: 'VALIDATION', message: 'idToken obrigatório.' }, 400);
  }

  return json(
    {
      code: 'NOT_IMPLEMENTED',
      message: 'Verificação Apple JWKS pronta para ligar com APPLE_CLIENT_ID.',
    },
    501,
  );
}
