import { mediaApi } from '../api/mediaApi';
import { secureTokens } from '../storage/secureTokens';
import { toUploadableImageUri } from '../../utils/persistableImageUri';

/**
 * Tenta R2 (presign → PUT → confirm). Se R2 não estiver configurado,
 * devolve data URL comprimida para o fallback D1.
 */
export async function uploadImageOrDataUrl(
  localUri: string | undefined,
): Promise<string | undefined> {
  if (!localUri) return undefined;

  const prepared = await toUploadableImageUri(localUri);
  if (!prepared) return undefined;

  if (!prepared.startsWith('data:image/')) {
    return prepared;
  }

  const token = await secureTokens.getAccessToken();
  if (!token) return prepared;

  try {
    const mimeMatch = prepared.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    const contentType = mimeMatch?.[1] || 'image/jpeg';
    const base64 = prepared.slice(prepared.indexOf(',') + 1);
    const binary = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

    const presign = await mediaApi.presign(token, contentType, `upload-${Date.now()}.jpg`);
    const put = await fetch(presign.uploadUrl, {
      method: 'PUT',
      headers: {
        ...(presign.headers ?? {}),
        Authorization: `Bearer ${token}`,
        'Content-Type': contentType,
      },
      body: binary,
    });
    if (!put.ok) {
      return prepared;
    }
    const confirmed = await mediaApi.confirm(token, presign.mediaId);
    return confirmed.url || prepared;
  } catch {
    // R2 ausente (503) ou falha de rede → mantém data URL.
    return prepared;
  }
}
