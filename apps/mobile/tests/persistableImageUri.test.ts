import { toPersistableImageUri, toUploadableImageUri } from '../src/utils/persistableImageUri';

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  manipulateAsync: jest.fn(async (uri: string) => {
    if (uri.includes('huge')) {
      return { uri, base64: 'x'.repeat(700_000) };
    }
    return { uri, base64: 'abc123' };
  }),
}));

describe('toPersistableImageUri', () => {
  it('converte asset em data URL comprimida', async () => {
    const uri = await toPersistableImageUri({
      uri: 'file:///tmp/treino.jpg',
      width: 100,
      height: 100,
    } as never);
    expect(uri).toBe('data:image/jpeg;base64,abc123');
  });

  it('retorna undefined sem asset', async () => {
    await expect(toPersistableImageUri(undefined)).resolves.toBeUndefined();
  });
});

describe('toUploadableImageUri', () => {
  it('mantém https', async () => {
    await expect(toUploadableImageUri('https://cdn.example/a.jpg')).resolves.toBe(
      'https://cdn.example/a.jpg',
    );
  });

  it('recomprimie data URL grande e aceita se couber', async () => {
    await expect(
      toUploadableImageUri(`data:image/jpeg;base64,${'x'.repeat(800_000)}`),
    ).resolves.toBe('data:image/jpeg;base64,abc123');
  });

  it('rejeita quando a recompressão ainda passa do limite', async () => {
    await expect(toUploadableImageUri('file:///tmp/huge-photo.jpg')).resolves.toBeUndefined();
  });
});
