import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Activity, HeartPulse } from 'lucide-react-native';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useIntegrationsStore } from '../../src/stores/integrationsStore';
import type { Integration } from '../../src/types/integrations';

function statusLabel(status: Integration['status']) {
  switch (status) {
    case 'CONNECTED':
      return 'Conectado';
    case 'CONNECTING':
      return 'Conectando…';
    case 'SYNCING':
      return 'Sincronizando…';
    case 'ERROR':
      return 'Erro';
    default:
      return 'Desconectado';
  }
}

export default function IntegrationsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const getVisible = useIntegrationsStore((s) => s.getVisible);
  const items = getVisible();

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
        Tudo{'\n'}conectado.
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Integrações compatíveis com este dispositivo. Estados abaixo são simulados —
        OAuth e HealthKit reais exigem credenciais e Development Build.
      </Text>

      <View style={{ marginTop: 22, gap: 12 }}>
        {items.map((item) => (
          <Pressable
            key={item.provider}
            onPress={() =>
              router.push(
                (item.provider === 'STRAVA'
                  ? '/integrations/strava'
                  : item.provider === 'APPLE_HEALTH'
                    ? '/integrations/apple-health'
                    : '/integrations/health-connect') as never,
              )
            }
            style={[
              styles.card,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
              },
            ]}
          >
            <View style={styles.icon}>
              {item.provider === 'STRAVA' ? (
                <Activity size={20} color={colors.primary} />
              ) : (
                <HeartPulse size={20} color={colors.primary} />
              )}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="heading3" style={{ fontSize: 16 }}>
                {item.name}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {item.description}
              </Text>
              <Text
                variant="caption"
                color={item.status === 'CONNECTED' ? colors.success : colors.textSecondary}
              >
                {statusLabel(item.status)}
                {item.lastSyncedAt
                  ? ` · sync ${new Date(item.lastSyncedAt).toLocaleString('pt-BR')}`
                  : ''}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Button
        label="Abrir fila offline"
        variant="ghost"
        style={{ marginTop: 18 }}
        onPress={() => router.push('/settings/offline' as never)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
