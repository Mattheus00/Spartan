import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { OfflineBanner } from '../../src/components/ui/OfflineBanner';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { ACTIVITY_META } from '../../src/constants/activity';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useOfflineStore } from '../../src/stores/offlineStore';

export default function OfflineQueueScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const isOnline = useOfflineStore((s) => s.isOnline);
  const pending = useOfflineStore((s) => s.pending);
  const setOnline = useOfflineStore((s) => s.setOnline);
  const syncAll = useOfflineStore((s) => s.syncAll);
  const removePending = useOfflineStore((s) => s.removePending);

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
        Fila offline
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
        Treinos preparados sem rede ficam aqui até a sincronização. Pontos oficiais só após
        confirmação do servidor.
      </Text>

      <View style={{ marginTop: 18 }}>
        <OfflineBanner />
      </View>

      <View style={{ gap: 10, marginBottom: 16 }}>
        <Button
          label={isOnline ? 'Simular offline' : 'Simular online'}
          variant="secondary"
          onPress={() => setOnline(!isOnline)}
        />
        <Button
          label="Sincronizar fila"
          disabled={!isOnline || pending.length === 0}
          onPress={() => void syncAll()}
        />
      </View>

      {pending.length === 0 ? (
        <Text variant="bodySmall" color={colors.textMuted}>
          Nenhum registro pendente.
        </Text>
      ) : (
        <View style={{ gap: 10 }}>
          {pending.map((item) => (
            <View
              key={item.localId}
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
                {ACTIVITY_META[item.type].label}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {item.durationMinutes} min · {item.syncStatus}
              </Text>
              {item.errorMessage ? (
                <Text variant="caption" color={colors.error}>
                  {item.errorMessage}
                </Text>
              ) : null}
              <Pressable onPress={() => removePending(item.localId)}>
                <Text variant="caption" color={colors.primary}>
                  Remover da fila
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
});
