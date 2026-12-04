import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { env } from '../../src/config/env';
import { useTheme } from '../../src/providers/ThemeProvider';

const documents = {
  terms: { title: 'Termos de uso', url: env.termsUrl },
  privacy: { title: 'Política de privacidade', url: env.privacyPolicyUrl },
};

export default function LegalDocumentScreen() {
  const { document } = useLocalSearchParams<{ document: string }>();
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const info = document === 'terms' || document === 'privacy' ? documents[document] : undefined;
  const url = info?.url;

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ gap: spacing.base, paddingTop: spacing.lg }}>
        <Text role="heading" variant="heading2">{info?.title ?? 'Documento indisponível'}</Text>
        {url?.startsWith('https://') ? (
          <Link href={url as `https://${string}`} style={{ color: colors.primary, textDecorationLine: 'underline' }}>
            Abrir documento oficial
          </Link>
        ) : (
          <Text color={colors.textSecondary}>
            O documento oficial ainda não está disponível nesta versão do Spartan.
          </Text>
        )}
        <Button
          label="Voltar"
          variant="secondary"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/(auth)/welcome');
          }}
        />
      </View>
    </Screen>
  );
}
