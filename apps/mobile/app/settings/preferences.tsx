import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import type { ThemeMode } from '../../src/theme';
import {
  cancelDailyWorkoutReminder,
  scheduleDailyWorkoutReminder,
} from '../../src/services/notifications/reminders';

const MODES: { label: string; value: ThemeMode }[] = [
  { label: 'Escuro', value: 'dark' },
  { label: 'Claro', value: 'light' },
  { label: 'Sistema', value: 'system' },
];

export default function PreferencesScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const themePreference = useAppStore((s) => s.themePreference);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const dailyReminderEnabled = useAppStore((s) => s.dailyReminderEnabled);
  const dailyReminderHour = useAppStore((s) => s.dailyReminderHour);
  const setDailyReminder = useAppStore((s) => s.setDailyReminder);
  const [hour, setHour] = useState(String(dailyReminderHour));
  const [saving, setSaving] = useState(false);

  const toggleReminder = async () => {
    setSaving(true);
    const nextEnabled = !dailyReminderEnabled;
    const parsedHour = Number(hour);
    const safeHour = Number.isFinite(parsedHour) ? parsedHour : 7;

    if (nextEnabled) {
      const result = await scheduleDailyWorkoutReminder(safeHour);
      if (!result.scheduled) {
        Alert.alert(
          'Lembrete',
          result.reason === 'denied'
            ? 'Permissão de notificação negada.'
            : 'Notificações locais indisponíveis neste ambiente.',
        );
        setSaving(false);
        return;
      }
      setDailyReminder(true, safeHour);
    } else {
      await cancelDailyWorkoutReminder();
      setDailyReminder(false);
    }
    setSaving(false);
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
          fontSize: 32,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        Preferências
      </Text>

      <Text variant="heading3" style={{ marginTop: 24, marginBottom: 12 }}>
        Tema
      </Text>
      <View style={{ gap: 10 }}>
        {MODES.map((mode) => {
          const selected = themePreference === mode.value;
          return (
            <Pressable
              key={mode.value}
              onPress={() => setThemePreference(mode.value)}
              style={[
                styles.option,
                {
                  borderRadius: radius.lg,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected
                    ? 'rgba(255,100,28,0.12)'
                    : colors.surface,
                },
              ]}
            >
              <Text variant="bodySmall">{mode.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text variant="heading3" style={{ marginTop: 28, marginBottom: 12 }}>
        Lembrete diário
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginBottom: 12 }}>
        Notificação local no Expo Go. Push remoto exige credenciais.
      </Text>
      <TextInput
        label="Horário (0-23)"
        value={hour}
        onChangeText={setHour}
        keyboardType="number-pad"
      />
      <Button
        label={dailyReminderEnabled ? 'Desativar lembrete' : 'Ativar lembrete'}
        variant={dailyReminderEnabled ? 'secondary' : 'primary'}
        loading={saving}
        onPress={toggleReminder}
        style={{ marginTop: 12 }}
      />

      <View style={{ marginTop: 28 }}>
        <Button label="Concluído" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    borderWidth: 1,
    padding: 16,
  },
});
