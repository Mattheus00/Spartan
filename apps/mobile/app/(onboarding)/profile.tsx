import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';
import { useOnboardingStore } from '../../src/stores/onboardingStore';

export default function OnboardingProfileScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const { displayName, username, bio, isPrivate, setProfile } = useOnboardingStore();

  useEffect(() => {
    if (user && !displayName) {
      setProfile({
        displayName: user.displayName,
        username: user.username,
        bio: user.bio ?? '',
      });
    }
  }, [user, displayName, setProfile]);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <OnboardingProgress step={3} />
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 24,
        }}
      >
        Configure seu{'\n'}perfil.
      </Text>

      <View style={{ marginTop: 22, gap: 12 }}>
        <View
          style={[
            styles.avatarPlaceholder,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <Text variant="caption" color={colors.textMuted}>
            Foto (opcional)
          </Text>
        </View>
        <TextInput
          label="Nome"
          value={displayName}
          onChangeText={(value) => setProfile({ displayName: value })}
        />
        <TextInput
          label="Nome de usuário"
          value={username}
          onChangeText={(value) =>
            setProfile({ username: value.replace(/\s/g, '').toLowerCase() })
          }
          autoCapitalize="none"
        />
        <TextInput
          label="Biografia (opcional)"
          value={bio}
          onChangeText={(value) => setProfile({ bio: value })}
          placeholder="Disciplina diária..."
        />

        <Pressable
          onPress={() => setProfile({ isPrivate: !isPrivate })}
          style={[
            styles.privacy,
            {
              borderRadius: radius.lg,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text variant="heading3" style={{ fontSize: 15 }}>
              Perfil privado
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              Apenas amigos veem suas atividades
            </Text>
          </View>
          <View
            style={[
              styles.switch,
              {
                backgroundColor: isPrivate ? colors.primary : colors.borderStrong,
              },
            ]}
          >
            <View
              style={[
                styles.knob,
                { alignSelf: isPrivate ? 'flex-end' : 'flex-start' },
              ]}
            />
          </View>
        </Pressable>
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        <Button
          label="Continuar"
          disabled={!displayName || !username}
          onPress={() => router.push('/(onboarding)/friends')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarPlaceholder: {
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 96,
    marginBottom: 8,
  },
  privacy: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switch: {
    width: 46,
    height: 28,
    borderRadius: 999,
    padding: 3,
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#F4F3EF',
  },
});
