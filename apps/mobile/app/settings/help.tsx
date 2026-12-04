import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { legalContact } from '../../src/content/legalDocuments';
import { useTheme } from '../../src/providers/ThemeProvider';

const FAQS = [
  {
    q: 'Como registro um treino?',
    a: 'Toque no botão laranja Treinar, escolha a modalidade e publique.',
  },
  {
    q: 'Pontos oficiais vêm de onde?',
    a: 'O app estima pontos. O backend é a autoridade final no ranking.',
  },
  {
    q: 'Strava já conecta de verdade?',
    a: 'Ainda não. A tela simula estados até existirem credenciais e API.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 32,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Ajuda
      </Text>

      <View style={{ marginTop: 22, gap: 12 }}>
        {FAQS.map((item) => (
          <View
            key={item.q}
            style={[
              styles.card,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
              },
            ]}
          >
            <Text variant="heading3" style={{ fontSize: 15 }}>
              {item.q}
            </Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              {item.a}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 24, gap: 10 }}>
        <Link href={`mailto:${legalContact.email}`} style={[styles.link, { color: colors.primaryPressed }]}>
          Contato por e-mail
        </Link>
        <Link
          href={{ pathname: '/legal/[document]', params: { document: 'terms' } }}
          style={[styles.link, { color: colors.primaryPressed }]}
        >
          Termos de uso
        </Link>
        <Link
          href={{ pathname: '/legal/[document]', params: { document: 'privacy' } }}
          style={[styles.link, { color: colors.primaryPressed }]}
        >
          Política de privacidade
        </Link>
        <Text variant="caption" color={colors.textMuted}>
          Versão {version}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { fontSize: 14, lineHeight: 21, textDecorationLine: 'underline' },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
});
