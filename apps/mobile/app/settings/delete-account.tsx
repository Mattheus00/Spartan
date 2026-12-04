import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { useOfflineStore } from '../../src/stores/offlineStore';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const clearQueue = useOfflineStore((s) => s.clearQueue);
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const destroy = async () => {
    if (confirmation.trim().toUpperCase() !== 'EXCLUIR') {
      Alert.alert('Confirmação', 'Digite EXCLUIR para confirmar.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    resetDemoData();
    clearQueue?.();
    const { stashAccountSession } = await import('../../src/stores/accountSession');
    stashAccountSession();
    await logout();
    setLoading(false);
    router.replace('/(auth)/welcome' as never);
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
          color: colors.error,
        }}
      >
        Excluir conta
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Esta ação apaga a sessão local, a fila offline e restaura os mocks do demo.
        No backend real, a exclusão seria permanente.
      </Text>

      <View
        style={[
          styles.card,
          {
            marginTop: 20,
            borderColor: colors.error,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
          },
        ]}
      >
        <Text variant="bodySmall">
          Digite <Text style={{ fontFamily: fonts.interBold }}>EXCLUIR</Text> para confirmar.
        </Text>
        <TextInput
          label="Confirmação"
          value={confirmation}
          onChangeText={setConfirmation}
          autoCapitalize="characters"
          placeholder="EXCLUIR"
        />
      </View>

      <View style={{ marginTop: 20 }}>
        <Button label="Excluir minha conta" variant="danger" loading={loading} onPress={destroy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
});
