import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as {
  apiUrl?: string;
  useMocks?: string | boolean;
};

const rawApiUrl =
  process.env.EXPO_PUBLIC_API_URL ??
  extra.apiUrl ??
  'https://spartan.matheuspcsilva25.workers.dev/api/v1';

const rawUseMocks =
  process.env.EXPO_PUBLIC_USE_MOCKS ??
  (typeof extra.useMocks === 'boolean'
    ? extra.useMocks
      ? 'true'
      : 'false'
    : extra.useMocks) ??
  'false';

export const env = {
  apiUrl: String(rawApiUrl).replace(/\/$/, ''),
  // Produção: mocks só se explicitamente "true"
  useMocks: String(rawUseMocks).toLowerCase() === 'true',
  termsUrl: process.env.EXPO_PUBLIC_TERMS_URL,
  privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL,
  legalOperator: process.env.EXPO_PUBLIC_LEGAL_OPERATOR?.trim() || undefined,
  legalCnpj: process.env.EXPO_PUBLIC_LEGAL_CNPJ?.trim() || undefined,
} as const;
