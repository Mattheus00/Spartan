import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';
import { getPasswordRules } from '../../src/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);

  const rules = useMemo(() => getPasswordRules(password), [password]);
  const passwordOk = rules.every((rule) => rule.ok);
  const canSubmit =
    email.includes('@') && passwordOk && password === confirm && password.length > 0;

  const onSubmit = async () => {
    clearError();
    if (password !== confirm) {
      useAuthStore.setState({ error: 'As senhas não coincidem.' });
      return;
    }
    const ok = await requestPasswordReset(email.trim().toLowerCase(), password);
    if (ok) setDone(true);
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Voltar
          </Text>
        </Pressable>
        <SpartanLogo size={48} variant="horizontal" />
      </Animated.View>

      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 24,
        }}
      >
        Recuperar{'\n'}acesso.
      </Text>

      {done ? (
        <View style={{ marginTop: 20, gap: 16 }}>
          <Text variant="body" color={colors.textSecondary}>
            Senha atualizada. Entre com o e-mail e a nova senha.
          </Text>
          <Button label="Ir para o login" onPress={() => router.replace('/(auth)/login')} />
        </View>
      ) : (
        <View style={{ marginTop: 20, gap: 14 }}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Defina uma nova senha para o e-mail da sua conta. Depois use essa senha no login
            em qualquer aparelho.
          </Text>
          <TextInput
            label="E-mail"
            value={email}
            onChangeText={(value) => {
              clearError();
              setEmail(value);
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextInput
            label="Nova senha"
            isPassword
            value={password}
            onChangeText={(value) => {
              clearError();
              setPassword(value);
            }}
          />
          <TextInput
            label="Confirmar nova senha"
            isPassword
            value={confirm}
            onChangeText={(value) => {
              clearError();
              setConfirm(value);
            }}
          />

          <View style={styles.rules}>
            {rules.map((rule) => (
              <Text
                key={rule.id}
                variant="caption"
                color={rule.ok ? colors.success ?? colors.primary : colors.textMuted}
              >
                {rule.ok ? '✓' : '·'} {rule.label}
              </Text>
            ))}
            {confirm.length > 0 ? (
              <Text
                variant="caption"
                color={
                  password === confirm
                    ? colors.success ?? colors.primary
                    : colors.error
                }
              >
                {password === confirm ? '✓ Senhas iguais' : '· Senhas diferentes'}
              </Text>
            ) : null}
          </View>

          {error ? (
            <Text variant="caption" color={colors.error}>
              {error}
            </Text>
          ) : null}

          <Button
            label="Salvar nova senha"
            loading={isLoading}
            disabled={!canSubmit}
            onPress={onSubmit}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 20,
    marginTop: 4,
  },
  rules: {
    gap: 4,
  },
});
