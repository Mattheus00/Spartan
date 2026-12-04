import React, { useState } from 'react';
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

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);
  const isLoading = useAuthStore((s) => s.isLoading);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = async () => {
    await requestPasswordReset(email);
    setSent(true);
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

      {sent ? (
        <View style={{ marginTop: 20, gap: 16 }}>
          <Text variant="body" color={colors.textSecondary}>
            Se existir uma conta com este e-mail, enviamos as instruções de recuperação.
          </Text>
          <Button label="Voltar ao login" onPress={() => router.replace('/(auth)/login')} />
        </View>
      ) : (
        <View style={{ marginTop: 20, gap: 14 }}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            Informe seu e-mail. Não confirmamos se a conta existe por segurança.
          </Text>
          <TextInput
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Button label="Enviar instruções" loading={isLoading} onPress={onSubmit} />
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
});
