import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useIntegrationsStore } from '../../src/stores/integrationsStore';

export default function AppleHealthScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const item = useIntegrationsStore((s) =>
    s.items.find((entry) => entry.provider === 'APPLE_HEALTH'),
  );
  const connect = useIntegrationsStore((s) => s.connect);
  const disconnect = useIntegrationsStore((s) => s.disconnect);

  if (!item) return null;
  const connected = item.status === 'CONNECTED' || item.status === 'SYNCING';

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
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Apple Saúde
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Dados lidos: treinos, duração e distância quando autorizados. Você pode revogar o
        acesso nas configurações do iPhone.
      </Text>

      <View
        style={[
          styles.card,
          {
            marginTop: 22,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
          },
        ]}
      >
        <Text variant="caption" color={colors.warning}>
          {item.note}
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
          Status: {item.status}
        </Text>
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        {!connected ? (
          <Button
            label="Simular conexão HealthKit"
            loading={item.status === 'CONNECTING'}
            onPress={() => void connect('APPLE_HEALTH')}
          />
        ) : (
          <Button
            label="Desconectar (simulado)"
            variant="secondary"
            onPress={() => void disconnect('APPLE_HEALTH')}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, padding: 16 },
});
