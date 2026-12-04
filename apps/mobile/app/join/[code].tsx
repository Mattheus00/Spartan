import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import type { Challenge } from '../../src/types/models';

export default function JoinChallengeScreen() {
  const { code: routeCode } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const joinChallengeByCode = useAppStore((s) => s.joinChallengeByCode);
  const [code, setCode] = useState(routeCode ?? '');
  const [joined, setJoined] = useState<Challenge | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (routeCode) {
      const challenge = joinChallengeByCode(routeCode);
      if (challenge) setJoined(challenge);
      else setError('Código inválido ou desafio não encontrado.');
    }
  }, [joinChallengeByCode, routeCode]);

  const submit = () => {
    const challenge = joinChallengeByCode(code);
    if (!challenge) {
      setError('Código inválido. Tente THE30, CENTURY ou BROTHER.');
      setJoined(null);
      return;
    }
    setError(null);
    setJoined(challenge);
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
        Entrar no desafio
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
        Use o código do convite ou o deep link spartan://join/CODIGO
      </Text>

      <View style={{ marginTop: 22, gap: 12 }}>
        <TextInput
          label="Código"
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          placeholder="THE30"
        />
        <Button label="Entrar" onPress={submit} />
      </View>

      {error ? (
        <Text variant="bodySmall" color={colors.error} style={{ marginTop: 14 }}>
          {error}
        </Text>
      ) : null}

      {joined ? (
        <View
          style={[
            styles.card,
            {
              marginTop: 18,
              borderColor: colors.primary,
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
            },
          ]}
        >
          <Text variant="caption" color={colors.primary}>
            VOCÊ ENTROU
          </Text>
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 28,
              textTransform: 'uppercase',
              marginTop: 6,
            }}
          >
            {joined.name}
          </Text>
          <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
            {joined.description}
          </Text>
          <Button
            label="Ver desafio"
            style={{ marginTop: 14 }}
            onPress={() => router.replace(`/challenge/${joined.id}` as never)}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
  },
});
