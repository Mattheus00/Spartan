/** @type {import('expo/config').ExpoConfig} */
const config = {
  name: 'Spartan',
  slug: 'spartan',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'spartan',
  userInterfaceStyle: 'dark',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'app.spartan.mobile',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#0C0A09',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    package: 'app.spartan.mobile',
    predictiveBackGestureEnabled: false,
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-image',
    'expo-secure-store',
    'expo-font',
    [
      'expo-image-picker',
      {
        photosPermission: 'O Spartan usa suas fotos para o perfil e check-ins de treino.',
        cameraPermission: 'O Spartan usa a câmera para registrar check-ins.',
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#0C0A09',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl:
      process.env.EXPO_PUBLIC_API_URL ??
      'https://spartan.matheuspcsilva25.workers.dev/api/v1',
    useMocks: process.env.EXPO_PUBLIC_USE_MOCKS ?? 'false',
  },
};

module.exports = config;
