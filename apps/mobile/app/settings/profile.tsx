import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { ACTIVITY_META, CHECKIN_ACTIVITY_OPTIONS } from '../../src/constants/activity';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAuthStore } from '../../src/stores/authStore';
import type { ActivityType } from '../../src/types/models';
import { toPersistableImageUri } from '../../src/utils/persistableImageUri';

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl);
  const [isPrivate, setIsPrivate] = useState(Boolean(user?.isPrivate));
  const [sports, setSports] = useState<ActivityType[]>(user?.favoriteSports ?? []);
  const [saving, setSaving] = useState(false);

  const toggleSport = (sport: ActivityType) => {
    setSports((prev) =>
      prev.includes(sport) ? prev.filter((item) => item !== sport) : [...prev, sport],
    );
  };

  const pickAvatar = async () => {
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão', 'Precisamos de acesso à galeria.');
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      base64: Platform.OS === 'web',
    });
    if (result.canceled) return;
    const uri = await toPersistableImageUri(result.assets[0]);
    if (uri) setAvatarUrl(uri);
  };

  const save = async () => {
    if (!displayName.trim() || !username.trim()) {
      Alert.alert('Campos obrigatórios', 'Nome e usuário são necessários.');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    updateUser({
      displayName: displayName.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      avatarUrl,
      isPrivate,
      favoriteSports: sports,
    });
    setSaving(false);
    Alert.alert('Perfil atualizado');
    router.back();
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
        Editar perfil
      </Text>

      <View style={{ alignItems: 'center', marginTop: 22, gap: 12 }}>
        <Avatar uri={avatarUrl} name={displayName || 'U'} size={96} ringColor={colors.primary} />
        <Button label="Trocar foto" variant="secondary" fullWidth={false} onPress={pickAvatar} />
      </View>

      <View style={{ marginTop: 22, gap: 12 }}>
        <TextInput label="Nome" value={displayName} onChangeText={setDisplayName} />
        <TextInput
          label="Usuário"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          label="Bio"
          value={bio}
          onChangeText={setBio}
          placeholder="Sua disciplina em uma frase"
        />
      </View>

      <Text variant="heading3" style={{ marginTop: 22, marginBottom: 10 }}>
        Esportes favoritos
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CHECKIN_ACTIVITY_OPTIONS.map((sport) => {
          const selected = sports.includes(sport);
          return (
            <Pressable
              key={sport}
              onPress={() => toggleSport(sport)}
              style={[
                styles.chip,
                {
                  borderRadius: radius.md,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected
                    ? 'rgba(255,100,28,0.14)'
                    : colors.surface,
                },
              ]}
            >
              <Text variant="caption" color={selected ? colors.primary : colors.textMuted}>
                {ACTIVITY_META[sport].shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => setIsPrivate((v) => !v)}
        style={[
          styles.privacy,
          {
            marginTop: 18,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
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
        <Text variant="caption" color={colors.primary}>
          {isPrivate ? 'Ativo' : 'Off'}
        </Text>
      </Pressable>

      <View style={{ marginTop: 24 }}>
        <Button label="Salvar" loading={saving} onPress={save} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  privacy: {
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
