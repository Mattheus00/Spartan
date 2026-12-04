import React, { useEffect } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import { toPersistableImageUri } from '../../src/utils/persistableImageUri';

export default function OnboardingProfileScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const { displayName, username, bio, avatarUrl, isPrivate, setProfile } =
    useOnboardingStore();

  useEffect(() => {
    if (user && !displayName) {
      setProfile({
        displayName: user.displayName,
        username: user.username,
        bio: user.bio ?? '',
        avatarUrl: user.avatarUrl,
      });
    }
  }, [user, displayName, setProfile]);

  const pickAvatar = async () => {
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso à galeria para escolher sua foto de perfil.',
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: Platform.OS !== 'web',
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (result.canceled) return;
    const uri = await toPersistableImageUri(result.assets[0]);
    if (uri) setProfile({ avatarUrl: uri });
  };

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
        <View style={styles.avatarBlock}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              avatarUrl ? 'Trocar foto de perfil' : 'Adicionar foto de perfil'
            }
            onPress={pickAvatar}
            style={[
              styles.avatarButton,
              {
                borderColor: avatarUrl ? colors.primary : colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          >
            {avatarUrl ? (
              <Avatar uri={avatarUrl} name={displayName || 'U'} size={96} />
            ) : (
              <View style={styles.avatarEmpty}>
                <Camera size={22} color={colors.primary} />
                <Text variant="caption" color={colors.textMuted} align="center">
                  Foto{'\n'}(opcional)
                </Text>
              </View>
            )}
          </Pressable>
          <Button
            label={avatarUrl ? 'Trocar foto' : 'Escolher foto'}
            variant="secondary"
            fullWidth={false}
            onPress={pickAvatar}
          />
          {avatarUrl ? (
            <Pressable hitSlop={8} onPress={() => setProfile({ avatarUrl: undefined })}>
              <Text variant="caption" color={colors.textMuted}>
                Remover foto
              </Text>
            </Pressable>
          ) : null}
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
          onPress={() => router.push('/onboarding/friends' as never)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarBlock: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  avatarButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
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
