import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

const MAX_UPLOAD_CHARS = 650_000;
const MAX_EDGE = 720;

/**
 * Redimensiona e comprime a foto para data URL estável e enviável à API.
 * Sem isso, fotos de celular passam de 700KB e o Worker descarta.
 */
export async function toPersistableImageUri(
  asset: ImagePickerAsset | undefined | null,
): Promise<string | undefined> {
  if (!asset?.uri) return undefined;

  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: MAX_EDGE } }],
      {
        compress: 0.55,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    if (manipulated.base64) {
      const dataUrl = `data:image/jpeg;base64,${manipulated.base64}`;
      if (dataUrl.length <= MAX_UPLOAD_CHARS) return dataUrl;
    }
  } catch {
    // cai no fallback abaixo
  }

  if (asset.base64) {
    const mimeType = asset.mimeType || 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${asset.base64}`;
    if (dataUrl.length <= MAX_UPLOAD_CHARS) return dataUrl;
  }

  if (Platform.OS !== 'web' && !asset.uri.startsWith('blob:')) {
    // file:// não sobe pra API — tenta converter
    return (await toUploadableImageUri(asset.uri)) ?? undefined;
  }

  try {
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    const dataUrl = await readBlobAsDataUrl(blob);
    if (dataUrl.length <= MAX_UPLOAD_CHARS) return dataUrl;
  } catch {
    // ignore
  }

  return undefined;
}

/** Garante URI enviável à API (data URL ou https), recomprimindo se preciso. */
export async function toUploadableImageUri(
  uri: string | undefined | null,
): Promise<string | undefined> {
  if (!uri) return undefined;
  if (uri.startsWith('https://') || uri.startsWith('http://')) return uri;

  if (uri.startsWith('data:image/')) {
    if (uri.length <= MAX_UPLOAD_CHARS) return uri;
    // Data URL grande: reprocessa via manipulate (salva temp no web/native).
    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 640 } }],
        {
          compress: 0.45,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );
      if (!manipulated.base64) return undefined;
      const next = `data:image/jpeg;base64,${manipulated.base64}`;
      return next.length <= MAX_UPLOAD_CHARS ? next : undefined;
    } catch {
      return undefined;
    }
  }

  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: MAX_EDGE } }],
      {
        compress: 0.55,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );
    if (!manipulated.base64) return undefined;
    const dataUrl = `data:image/jpeg;base64,${manipulated.base64}`;
    return dataUrl.length <= MAX_UPLOAD_CHARS ? dataUrl : undefined;
  } catch {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const dataUrl = await readBlobAsDataUrl(blob);
      return dataUrl.length <= MAX_UPLOAD_CHARS ? dataUrl : undefined;
    } catch {
      return undefined;
    }
  }
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('Failed to encode image'));
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('Failed to read image'));
    };
    reader.readAsDataURL(blob);
  });
}
