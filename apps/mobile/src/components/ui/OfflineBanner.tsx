import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { useOfflineStore } from '../../stores/offlineStore';
import { Text } from './Text';

export function OfflineBanner() {
  const { colors, radius } = useTheme();
  const isOnline = useOfflineStore((s) => s.isOnline);
  const pending = useOfflineStore((s) => s.pending);
  const syncAll = useOfflineStore((s) => s.syncAll);
  const setOnline = useOfflineStore((s) => s.setOnline);

  if (isOnline && pending.length === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: isOnline ? 'rgba(185,250,115,0.12)' : 'rgba(243,182,91,0.16)',
          borderColor: isOnline ? colors.success : colors.warning,
          borderRadius: radius.md,
        },
      ]}
      accessibilityRole="summary"
    >
      <WifiOff size={16} color={isOnline ? colors.success : colors.warning} />
      <View style={{ flex: 1 }}>
        <Text variant="caption" color={colors.textPrimary}>
          {isOnline
            ? `${pending.length} registro(s) pendente(s) de sincronização.`
            : 'Sem conexão. Seus registros pendentes serão sincronizados quando possível.'}
        </Text>
      </View>
      {isOnline && pending.length > 0 ? (
        <Pressable onPress={() => void syncAll()} hitSlop={8}>
          <Text variant="caption" color={colors.primary}>
            Sincronizar
          </Text>
        </Pressable>
      ) : (
        <Pressable onPress={() => setOnline(true)} hitSlop={8}>
          <Text variant="caption" color={colors.primary}>
            Simular online
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
});
