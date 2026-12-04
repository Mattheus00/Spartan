import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';

/**
 * On web, expo-image-picker returns short-lived `blob:` URIs that can fail to
 * render later in the feed. Prefer a data URL so the photo survives navigation.
 */
export async function toPersistableImageUri(
  asset: ImagePickerAsset | undefined | null,
): Promise<string | undefined> {
  if (!asset?.uri) return undefined;

  if (Platform.OS !== 'web') {
    return asset.uri;
  }

  if (asset.base64) {
    const mimeType = asset.mimeType || 'image/jpeg';
    return `data:${mimeType};base64,${asset.base64}`;
  }

  try {
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    return await readBlobAsDataUrl(blob);
  } catch {
    return asset.uri;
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
