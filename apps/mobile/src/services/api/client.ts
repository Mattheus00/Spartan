import { env } from '../../config/env';
import { secureTokens } from '../storage/secureTokens';
import type { TokenResponse } from './types';

type RequestOptions = Omit<RequestInit, 'headers'> & {
  token?: string;
  headers?: Record<string, string>;
  skipAuthRefresh?: boolean;
};

type SessionExpiredHandler = () => void | Promise<void>;

let onSessionExpired: SessionExpiredHandler | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null) {
  onSessionExpired = handler;
}

async function refreshAccessToken(baseUrl: string): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshToken = await secureTokens.getRefreshToken();
        if (!refreshToken) return null;
        const response = await fetch(`${baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) return null;
        const payload = (await response.json()) as TokenResponse;
        await secureTokens.save(payload.accessToken, payload.refreshToken);
        return payload.accessToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export class ApiClient {
  constructor(private readonly baseUrl = env.apiUrl) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    if (env.useMocks) {
      throw new Error(
        `API real desabilitada (EXPO_PUBLIC_USE_MOCKS=true). Path: ${path}`,
      );
    }

    const { token, headers: extraHeaders, skipAuthRefresh, ...rest } = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...extraHeaders,
    };

    // Login/registro/reset não devem reaproveitar token antigo no header.
    const isPublicAuth =
      path.startsWith('/auth/login') ||
      path.startsWith('/auth/register') ||
      path.startsWith('/auth/password/') ||
      path.startsWith('/auth/refresh');

    if (!isPublicAuth) {
      const accessToken = token ?? (await secureTokens.getAccessToken()) ?? undefined;
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...rest,
      headers,
    });

    if (response.status === 401 && !skipAuthRefresh && !isPublicAuth) {
      const nextToken = await refreshAccessToken(this.baseUrl);
      if (nextToken) {
        return this.request<T>(path, {
          ...options,
          token: nextToken,
          skipAuthRefresh: true,
        });
      }
      await onSessionExpired?.();
      throw {
        code: 'SESSION_EXPIRED',
        message: 'Sessão expirada. Entre novamente.',
      };
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (!response.ok) {
      const payload = await response.json().catch(() => ({
        code: 'HTTP_ERROR',
        message: `HTTP ${response.status}`,
      }));
      throw payload;
    }

    return response.json() as Promise<T>;
  }
}

export const apiClient = new ApiClient();
