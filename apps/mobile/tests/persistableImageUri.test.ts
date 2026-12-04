import { Platform } from 'react-native';
import { toPersistableImageUri } from '../src/utils/persistableImageUri';

describe('toPersistableImageUri', () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalOS });
  });

  it('mantém a uri nativa sem converter', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    const uri = await toPersistableImageUri({
      uri: 'file:///tmp/treino.jpg',
      width: 100,
      height: 100,
    } as never);
    expect(uri).toBe('file:///tmp/treino.jpg');
  });

  it('converte base64 em data URL no web', async () => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const uri = await toPersistableImageUri({
      uri: 'blob:https://example.com/abc',
      width: 100,
      height: 100,
      mimeType: 'image/jpeg',
      base64: 'abc123',
    } as never);
    expect(uri).toBe('data:image/jpeg;base64,abc123');
  });

  it('retorna undefined sem asset', async () => {
    await expect(toPersistableImageUri(undefined)).resolves.toBeUndefined();
  });
});
