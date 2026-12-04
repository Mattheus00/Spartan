import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useIntegrationsStore } from '../../src/stores/integrationsStore';

export default function HealthConnectScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const item = useIntegrationsStore((s) =>
    s.items.find((entry) => entry.provider === 'HEALTH_CONNECT'),
  );
  const connect = useIntegrationsStore((s) => s.connect);
  const disconnect = useIntegrationsStore((s) => s.disconnect);
  const sync = useIntegrationsStore((s) => s.sync);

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
        Health Connect
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Sincronize atividades do Android. Permissões e revogação ficam no Health Connect do
        sistema.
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
            label="Simular conexão"
            loading={item.status === 'CONNECTING'}
            onPress={() => void connect('HEALTH_CONNECT')}
          />
        ) : (
          <>
            <Button
              label="Sincronizar"
              loading={item.status === 'SYNCING'}
              onPress={() => void sync('HEALTH_CONNECT')}
            />
            <Button
              label="Desconectar"
              variant="secondary"
              onPress={() => void disconnect('HEALTH_CONNECT')}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, padding: 16 },
});
