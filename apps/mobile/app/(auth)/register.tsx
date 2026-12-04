import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { startAccountSession } from '../../src/stores/accountSession';
import { useAuthStore } from '../../src/stores/authStore';
import { getPasswordRules, validatePassword } from '../../src/utils/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);

  const passwordHints = useMemo(() => getPasswordRules(password), [password]);
  const passwordValid = validatePassword(password).valid;

  const confirmError =
    confirm && confirm !== password ? 'As senhas não coincidem' : undefined;

  const onSubmit = async () => {
    clearError();
    if (!accepted) {
      return;
    }
    if (!passwordValid || confirm !== password) return;

    const ok = await register({ name, username, email, password });
    if (ok) {
      const user = useAuthStore.getState().user;
      if (user) await startAccountSession(user);
      router.replace('/onboarding/goals' as never);
    }
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
            marginTop: 20,
            marginBottom: 8,
          }}
        >
          Entre na{'\n'}arena.
        </Text>
        <Text variant="bodySmall" color={colors.textSecondary} style={{ marginBottom: 22 }}>
          Crie sua conta e comece a construir seu legado.
        </Text>

        <View style={{ gap: 12 }}>
          <TextInput label="Nome" value={name} onChangeText={setName} autoComplete="name" />
          <TextInput
            label="Nome de usuário"
            value={username}
            onChangeText={(v) => setUsername(v.replace(/\s/g, '').toLowerCase())}
            autoCapitalize="none"
          />
          <TextInput
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            isPassword
          />
          <View style={{ gap: 4 }}>
            {passwordHints.map((hint) => (
              <Text
                key={hint.label}
                variant="caption"
                color={hint.ok ? colors.success : colors.textMuted}
              >
                {hint.ok ? '✓' : '○'} {hint.label}
              </Text>
            ))}
          </View>
          <TextInput
            label="Confirmar senha"
            value={confirm}
            onChangeText={setConfirm}
            isPassword
            error={confirmError}
          />

          <Text variant="bodySmall" color={colors.textSecondary}>
            Leia os{' '}
            <Link
              href={{ pathname: '/legal/[document]', params: { document: 'terms' } }}
              style={[styles.legalLink, { color: colors.primaryPressed }]}
            >
              Termos de uso
            </Link>
            {' e a '}
            <Link
              href={{ pathname: '/legal/[document]', params: { document: 'privacy' } }}
              style={[styles.legalLink, { color: colors.primaryPressed }]}
            >
              Política de privacidade
            </Link>
            .
          </Text>
          <Pressable
            onPress={() => setAccepted((v) => !v)}
            style={styles.terms}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: accepted }}
            role="checkbox"
            aria-checked={accepted}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: accepted ? colors.primary : colors.borderStrong,
                  backgroundColor: accepted ? colors.primary : 'transparent',
                },
              ]}
            />
            <Text variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
              Li e aceito os Termos de uso.
            </Text>
          </Pressable>

          {error ? (
            <Text variant="caption" color={colors.error}>
              {error}
            </Text>
          ) : null}

          <Button
            label="Criar conta"
            loading={isLoading}
            disabled={!accepted || !passwordValid || Boolean(confirmError)}
            onPress={onSubmit}
          />

          <Pressable onPress={() => router.push('/(auth)/login')}>
            <Text variant="bodySmall" color={colors.textSecondary} align="center">
              Já tenho conta ·{' '}
              <Text variant="bodySmall" color={colors.primary}>
                Entrar
              </Text>
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 20,
    marginTop: 4,
  },
  terms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  legalLink: { textDecorationLine: 'underline' },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
  },
});
