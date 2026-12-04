import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';

const SESSIONS = [
  { id: 'current', label: 'Este aparelho', detail: 'Expo Go · agora', current: true },
  { id: 'web', label: 'Chrome · Windows', detail: 'há 2 dias', current: false },
  { id: 'tablet', label: 'iPad', detail: 'há 5 dias', current: false },
];

export default function SecurityScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [sessions, setSessions] = useState(SESSIONS);
  const [saving, setSaving] = useState(false);

  const changePassword = async () => {
    if (currentPassword.length < 6 || nextPassword.length < 8) {
      Alert.alert('Senha inválida', 'Use a senha atual e uma nova com 8+ caracteres.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setCurrentPassword('');
    setNextPassword('');
    Alert.alert('Senha atualizada', 'Alteração simulada no modo demo.');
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
        Segurança
      </Text>

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Trocar senha
      </Text>
      <View style={{ gap: 12 }}>
        <TextInput
          label="Senha atual"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
        />
        <TextInput
          label="Nova senha"
          value={nextPassword}
          onChangeText={setNextPassword}
          secureTextEntry
        />
        <Button label="Atualizar senha" loading={saving} onPress={changePassword} />
      </View>

      <Text variant="heading3" style={{ marginTop: 28, marginBottom: 12 }}>
        Sessões ativas
      </Text>
      <View style={{ gap: 8 }}>
        {sessions.map((session) => (
          <View
            key={session.id}
            style={[
              styles.row,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text variant="heading3" style={{ fontSize: 15 }}>
                {session.label}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {session.detail}
              </Text>
            </View>
            {session.current ? (
              <Text variant="caption" color={colors.primary}>
                Atual
              </Text>
            ) : null}
          </View>
        ))}
      </View>

      <View style={{ marginTop: 16 }}>
        <Button
          label="Encerrar outras sessões"
          variant="secondary"
          onPress={() => {
            setSessions((prev) => prev.filter((item) => item.current));
            Alert.alert('Sessões', 'As demais sessões foram encerradas (demo).');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
