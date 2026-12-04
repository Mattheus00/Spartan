import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Apple } from 'lucide-react-native';
import { SpartanLogo } from '../../src/components/brand/SpartanLogo';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { startAccountSession, waitForAuthHydration } from '../../src/stores/accountSession';
import { useAuthStore } from '../../src/stores/authStore';

export default function LoginScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const emailError = useMemo(() => {
    if (!email) return undefined;
    return email.includes('@') ? undefined : 'Informe um e-mail válido';
  }, [email]);

  const onSubmit = async () => {
    clearError();
    try {
      await waitForAuthHydration();
      const ok = await login(email.trim().toLowerCase(), password);
      if (!ok) return;
      // Confirma que a sessão ainda está autenticada (evita race com sync remoto).
      if (!useAuthStore.getState().isAuthenticated) {
        useAuthStore.setState({
          error: 'Login interrompido. Tente novamente.',
        });
        return;
      }
      const user = useAuthStore.getState().user;
      if (user) await startAccountSession(user);
      if (useAuthStore.getState().hasCompletedOnboarding) {
        router.replace('/(tabs)');
      } else {
        router.replace('/onboarding/goals' as never);
      }
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string'
          ? (err as { message: string }).message
          : 'Não foi possível entrar agora. Verifique a conexão e tente novamente.';
      useAuthStore.setState({
        isLoading: false,
        isAuthenticated: false,
        error: message,
      });
    }
  };

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text variant="bodySmall" color={colors.textSecondary}>
              Voltar
            </Text>
          </Pressable>
          <SpartanLogo size={56} variant="vertical" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.copy}>
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 36,
              lineHeight: 38,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            De volta{'\n'}à arena.
          </Text>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Use o mesmo e-mail e senha em qualquer aparelho. A conta fica na nuvem.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(400)} style={styles.form}>
          <TextInput
            label="E-mail"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            value={email}
            onChangeText={(value) => {
              clearError();
              setEmail(value);
            }}
            error={emailError}
          />
          <TextInput
            label="Senha"
            isPassword
            value={password}
            onChangeText={(value) => {
              clearError();
              setPassword(value);
            }}
          />

          <Pressable
            hitSlop={8}
            style={{ alignSelf: 'flex-end' }}
            onPress={() => router.push('/(auth)/forgot-password')}
          >
            <Text variant="caption" color={colors.primary}>
              Esqueci minha senha
            </Text>
          </Pressable>

          {error ? (
            <Text variant="caption" color={colors.error}>
              {error}
            </Text>
          ) : null}

          <Button label="Entrar" loading={isLoading} onPress={onSubmit} />

          <View style={styles.separatorRow}>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            <Text variant="caption" color={colors.textMuted}>
              ou
            </Text>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
          </View>

          <Button
            label="Continuar com Google"
            variant="secondary"
            onPress={() =>
              useAuthStore.setState({
                error: 'Login com Google ainda não está disponível. Entre com e-mail e senha.',
              })
            }
          />
          {Platform.OS === 'ios' ? (
            <Button
              label="Continuar com Apple"
              variant="secondary"
              leftIcon={<Apple size={18} color={colors.textPrimary} />}
              onPress={() =>
                useAuthStore.setState({
                  error: 'Login com Apple ainda não está disponível. Entre com e-mail e senha.',
                })
              }
            />
          ) : null}

          <Pressable
            onPress={() => router.push('/(auth)/register')}
            style={{ marginTop: 8 }}
          >
            <Text variant="bodySmall" color={colors.textSecondary} align="center">
              Ainda não tem conta?{' '}
              <Text variant="bodySmall" color={colors.primary}>
                Criar conta
              </Text>
            </Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    gap: 28,
    marginTop: 8,
    marginBottom: 28,
  },
  copy: {
    gap: 10,
    marginBottom: 28,
  },
  form: {
    gap: 14,
  },
  separatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  line: {
    flex: 1,
    height: 1,
  },
});
