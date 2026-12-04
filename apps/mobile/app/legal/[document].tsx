import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { env } from '../../src/config/env';
import { legalContact, legalDocuments } from '../../src/content/legalDocuments';
import { useTheme } from '../../src/providers/ThemeProvider';

const officialUrls = {
  terms: env.termsUrl,
  privacy: env.privacyPolicyUrl,
};

export default function LegalDocumentScreen() {
  const { document } = useLocalSearchParams<{ document: string }>();
  const router = useRouter();
  const { colors, mode, radius, spacing } = useTheme();
  const key =
    document === 'terms' || document === 'privacy' ? document : undefined;
  const info = key ? legalDocuments[key] : undefined;
  const otherKey = key === 'terms' ? 'privacy' : 'terms';
  const officialUrl = key ? officialUrls[key]?.trim() : undefined;
  const hasOfficialUrl = officialUrl?.startsWith('https://');
  const linkColor =
    mode === 'light' ? colors.primaryPressed : colors.primaryLight;
  const linkStyle = [styles.link, { color: linkColor }];

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(auth)/welcome');
  };

  return (
    <Screen
      scroll
      edges={['top', 'left', 'right', 'bottom']}
      contentStyle={styles.content}
    >
      <Pressable
        accessibilityRole="button"
        onPress={goBack}
        style={styles.back}
      >
        <ArrowLeft size={18} color={colors.textPrimary} />
        <Text variant="bodySmall">Voltar</Text>
      </Pressable>
      <View style={{ gap: spacing.sm }}>
        <Text role="heading" variant="heading1">
          {info?.title ?? 'Documento indisponível'}
        </Text>
        {info && env.useMocks && !hasOfficialUrl ? (
          <Text color={colors.textSecondary}>{info.summary}</Text>
        ) : null}
      </View>

      {hasOfficialUrl ? (
        <Link href={officialUrl as `https://${string}`} style={linkStyle}>
          Abrir documento oficial
        </Link>
      ) : info && env.useMocks ? (
        <>
          <View
            style={[
              styles.contact,
              {
                borderColor: colors.border,
                borderRadius: radius.lg,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <Text variant="caption" color={colors.textSecondary}>
              Demonstração · Versão para revisão · 3 de dezembro de 2026
            </Text>
            <Text role="heading" variant="heading3">
              Responsável e contato
            </Text>
            <Text variant="bodySmall">Marca Spartan</Text>
            {legalContact.operator ? (
              <Text variant="bodySmall" color={colors.textSecondary}>
                {legalContact.operator}
              </Text>
            ) : null}
            {legalContact.cnpj ? (
              <Text variant="bodySmall">CNPJ {legalContact.cnpj}</Text>
            ) : null}
            <Link href={`mailto:${legalContact.email}`} style={linkStyle}>
              {legalContact.email}
            </Link>
          </View>

          {info.sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text role="heading" variant="heading3">
                {section.title}
              </Text>
              {section.paragraphs.map((paragraph) => (
                <Text
                  key={paragraph}
                  variant="bodySmall"
                  color={colors.textSecondary}
                  style={styles.paragraph}
                >
                  {paragraph}
                </Text>
              ))}
              {section.links?.map(({ href, label }) => (
                <Link key={href} href={href} style={linkStyle}>
                  {label}
                </Link>
              ))}
            </View>
          ))}

          <Link
            href={{
              pathname: '/legal/[document]',
              params: { document: otherKey },
            }}
            style={linkStyle}
          >
            {legalDocuments[otherKey].title}
          </Link>
        </>
      ) : (
        <Text color={colors.textSecondary}>
          O documento oficial ainda não está disponível nesta versão do Spartan.
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 720,
    paddingBottom: 44,
    gap: 24,
  },
  back: {
    alignSelf: 'flex-start',
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contact: { borderWidth: 1, padding: 16, gap: 7 },
  section: { gap: 9 },
  paragraph: { lineHeight: 23 },
  link: { fontSize: 14, lineHeight: 21, textDecorationLine: 'underline' },
});
