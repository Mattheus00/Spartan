import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Camera, Image as ImageIcon } from 'lucide-react-native';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';
import { useOnboardingStore } from '../../src/stores/onboardingStore';

export default function PermissionsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const {
    displayName,
    username,
    bio,
    avatarUrl,
    isPrivate,
    sports,
    setNotificationsEnabled,
  } = useOnboardingStore();

  const finish = (enableNotifications: boolean) => {
    setNotificationsEnabled(enableNotifications);
    completeOnboarding({
      displayName,
      username,
      bio,
      avatarUrl,
      isPrivate,
      favoriteSports: sports,
    });
    router.replace('/(tabs)');
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <OnboardingProgress step={5} />
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 24,
        }}
      >
        Permissões{'\n'}com propósito.
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Explicamos o benefício antes de pedir. Você pode usar o app sem autorizar tudo agora.
      </Text>

      <View style={{ marginTop: 22, gap: 12 }}>
        <PermCard
          icon={<Bell size={20} color={colors.primary} />}
          title="Notificações"
          description="Ranking, convites e lembretes sem spam."
        />
        <PermCard
          icon={<Camera size={20} color={colors.primary} />}
          title="Câmera"
          description="Só quando você for registrar um check-in."
        />
        <PermCard
          icon={<ImageIcon size={20} color={colors.primary} />}
          title="Galeria"
          description="Para anexar fotos de treino quando quiser."
        />
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        <Button label="Ativar notificações e entrar" onPress={() => finish(true)} />
        <Button label="Continuar sem permissões" variant="ghost" onPress={() => finish(false)} />
      </View>
    </Screen>
  );

  function PermCard({
    icon,
    title,
    description,
  }: {
    icon: React.ReactNode;
    title: string;
    description: string;
  }) {
    return (
      <View
        style={[
          styles.card,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
          },
        ]}
      >
        {icon}
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="heading3" style={{ fontSize: 15 }}>
            {title}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {description}
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
});
