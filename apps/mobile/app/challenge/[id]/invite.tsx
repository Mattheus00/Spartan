import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Copy, Share2 } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { InviteQr } from '../../../src/components/brand/InviteQr';
import { SpartanLogo } from '../../../src/components/brand/SpartanLogo';
import { Button } from '../../../src/components/ui/Button';
import { Screen } from '../../../src/components/ui/Screen';
import { Text } from '../../../src/components/ui/Text';
import { useTheme } from '../../../src/providers/ThemeProvider';
import { useAppStore } from '../../../src/stores/appStore';

export default function ChallengeInviteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const challenge = useAppStore((s) => s.challenges.find((c) => c.id === id));
  const [copied, setCopied] = useState(false);

  const inviteCode = useMemo(
    () =>
      (challenge?.name ?? 'SPARTAN')
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 6)
        .toUpperCase()
        .padEnd(6, 'X'),
    [challenge?.name],
  );

  const inviteLink = `https://spartan.app/join/${inviteCode}`;

  const copyLink = async () => {
    try {
      await Clipboard.setStringAsync(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      Alert.alert('Convite', inviteLink);
    }
  };

  const shareInvite = async () => {
    await Share.share({
      message: `Entre no desafio ${challenge?.name ?? 'Spartan'}: ${inviteLink}`,
    });
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={() => router.back()} hitSlop={10}>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Voltar
        </Text>
      </Pressable>

      <Animated.View entering={FadeInDown.duration(350)} style={{ marginTop: 20, alignItems: 'center' }}>
        <SpartanLogo size={56} variant="symbol" />
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 40,
            lineHeight: 42,
            textTransform: 'uppercase',
            textAlign: 'center',
            marginTop: 18,
          }}
        >
          Ninguém{'\n'}evolui sozinho.
        </Text>
        <Text
          variant="bodySmall"
          color={colors.textSecondary}
          align="center"
          style={{ marginTop: 10, maxWidth: 300 }}
        >
          Convide sua comunidade para {challenge?.name ?? 'este desafio'}.
        </Text>
      </Animated.View>

      <View
        style={[
          styles.card,
          {
            marginTop: 28,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
          },
        ]}
      >
        <Text variant="caption" color={colors.textMuted}>
          Código de convite
        </Text>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 36,
            letterSpacing: 4,
            color: colors.primary,
          }}
        >
          {inviteCode}
        </Text>

        <View style={styles.qrWrap}>
          <InviteQr value={inviteLink} size={168} color={colors.textPrimary} background={colors.surface} />
        </View>

        <Text variant="caption" color={colors.textMuted} align="center">
          {inviteLink}
        </Text>
      </View>

      <View style={{ marginTop: 18, gap: 10 }}>
        <Button
          label={copied ? 'Link copiado' : 'Copiar link'}
          variant="secondary"
          leftIcon={<Copy size={16} color={colors.textPrimary} />}
          onPress={copyLink}
        />
        <Button
          label="Compartilhar"
          leftIcon={<Share2 size={16} color="#0C0C0C" />}
          onPress={shareInvite}
        />
        <Button label="Compartilhar no WhatsApp" variant="ghost" onPress={shareInvite} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  qrWrap: {
    paddingVertical: 8,
  },
});
