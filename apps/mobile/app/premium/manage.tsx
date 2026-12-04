import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';

export default function ManageSubscriptionScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const [loading, setLoading] = useState(false);

  const renewDate = new Date();
  renewDate.setMonth(renewDate.getMonth() + 1);

  const cancel = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    updateUser({ isPro: false });
    setLoading(false);
    Alert.alert('Assinatura', 'Cancelamento simulado. Você voltou ao plano gratuito.');
  };

  const restore = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    updateUser({ isPro: true });
    setLoading(false);
    Alert.alert('Restaurado', 'Compras restauradas no modo demo.');
  };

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
          fontSize: 34,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Assinatura
      </Text>

      <View
        style={[
          styles.card,
          {
            marginTop: 20,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
          },
        ]}
      >
        <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
          PLANO ATUAL
        </Text>
        <Text
          style={{
            fontFamily: fonts.barlowExtraBold,
            fontSize: 28,
            textTransform: 'uppercase',
            marginTop: 8,
          }}
        >
          {user?.isPro ? 'Spartan PRO' : 'Gratuito'}
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
          {user?.isPro
            ? `Renovação em ${renewDate.toLocaleDateString('pt-BR')}`
            : 'Desbloqueie desafios ilimitados e estatísticas avançadas.'}
        </Text>
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        {!user?.isPro ? (
          <Button label="Assinar PRO" onPress={() => router.push('/premium' as never)} />
        ) : (
          <Button
            label="Cancelar assinatura"
            variant="danger"
            loading={loading}
            onPress={cancel}
          />
        )}
        <Button
          label="Restaurar compras"
          variant="secondary"
          loading={loading}
          onPress={restore}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 18,
  },
});
