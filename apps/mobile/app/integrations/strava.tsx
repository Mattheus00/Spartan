import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useIntegrationsStore } from '../../src/stores/integrationsStore';

export default function StravaIntegrationScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const item = useIntegrationsStore((s) =>
    s.items.find((entry) => entry.provider === 'STRAVA'),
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
          fontSize: 36,
          lineHeight: 38,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Strava
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Importe atividades de corrida e ciclismo. Em produção, o OAuth é intermediado pelo
        backend — o app nunca guarda o client secret.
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
        <Text variant="heading3">Status</Text>
        <Text variant="bodySmall" color={colors.textSecondary}>
          {item.status}
        </Text>
        {item.lastSyncedAt ? (
          <Text variant="caption" color={colors.textMuted}>
            Última sincronização: {new Date(item.lastSyncedAt).toLocaleString('pt-BR')}
          </Text>
        ) : null}
        <Text variant="caption" color={colors.warning} style={{ marginTop: 8 }}>
          {item.note}
        </Text>
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        {!connected ? (
          <Button
            label="Conectar com Strava (simulado)"
            loading={item.status === 'CONNECTING'}
            onPress={() => void connect('STRAVA')}
          />
        ) : (
          <>
            <Button
              label="Sincronizar novamente"
              loading={item.status === 'SYNCING'}
              onPress={() => void sync('STRAVA')}
            />
            <Button
              label="Desconectar"
              variant="secondary"
              onPress={() => void disconnect('STRAVA')}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
});
