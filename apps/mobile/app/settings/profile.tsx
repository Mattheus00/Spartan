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
import { env } from '../../src/config/env';
import { useTheme } from '../../src/providers/ThemeProvider';
import { usersApi } from '../../src/services/api/usersApi';
import { useAuthStore } from '../../src/stores/authStore';
import type { ActivityType } from '../../src/types/models';
import { uploadImageOrDataUrl } from '../../src/services/media/uploadImage';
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
      base64: true,
      allowsEditing: Platform.OS !== 'web',
      aspect: [1, 1],
    });
    if (result.canceled) return;
    const uri = await toPersistableImageUri(result.assets[0]);
    if (!uri) {
      Alert.alert('Foto', 'Não foi possível processar essa imagem. Tente outra.');
      return;
    }
    setAvatarUrl(uri);
  };

  const save = async () => {
    if (!displayName.trim() || !username.trim()) {
      Alert.alert('Campos obrigatórios', 'Nome e usuário são necessários.');
      return;
    }
    setSaving(true);
    try {
      if (!env.useMocks) {
        const uploadedAvatar = avatarUrl
          ? await uploadImageOrDataUrl(avatarUrl)
          : null;
        const remote = await usersApi.patchMe({
          displayName: displayName.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          isPrivate,
          favoriteSports: sports,
          avatarUrl: uploadedAvatar ?? null,
        });
        updateUser({
          displayName: remote.displayName,
          username: remote.username,
          bio: remote.bio ?? bio.trim(),
          avatarUrl: remote.avatarUrl ?? avatarUrl,
          isPrivate: remote.isPrivate,
          favoriteSports: (remote.favoriteSports as ActivityType[]) ?? sports,
        });
      } else {
        updateUser({
          displayName: displayName.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          avatarUrl,
          isPrivate,
          favoriteSports: sports,
        });
      }
      Alert.alert('Perfil atualizado');
      router.back();
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string'
          ? (err as { message: string }).message
          : 'Não foi possível salvar o perfil. Tente novamente.';
      Alert.alert('Erro', message);
    } finally {
      setSaving(false);
    }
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

      <View style={{ alignItems: 'center', marginTop: 20, gap: 12 }}>
        <Avatar uri={avatarUrl} name={displayName || 'U'} size={96} ringColor={colors.primary} />
        <Button label="Trocar foto" variant="secondary" onPress={pickAvatar} />
        {avatarUrl ? (
          <Pressable hitSlop={8} onPress={() => setAvatarUrl(undefined)}>
            <Text variant="caption" color={colors.error}>
              Remover foto
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={{ marginTop: 20, gap: 12 }}>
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
          multiline
          style={{ minHeight: 80 }}
        />
      </View>

      <Pressable
        onPress={() => setIsPrivate((v) => !v)}
        style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' }}
      >
        <Text variant="body">Perfil privado</Text>
        <Text variant="bodySmall" color={colors.primary}>
          {isPrivate ? 'Sim' : 'Não'}
        </Text>
      </Pressable>

      <Text variant="caption" color={colors.textMuted} style={{ marginTop: 16 }}>
        Esportes favoritos
      </Text>
      <View style={styles.sports}>
        {CHECKIN_ACTIVITY_OPTIONS.map((sport) => {
          const active = sports.includes(sport);
          return (
            <Pressable
              key={sport}
              onPress={() => toggleSport(sport)}
              style={[
                styles.chip,
                {
                  borderRadius: radius.md,
                  borderColor: active ? colors.primary : colors.border,
                  backgroundColor: active ? 'rgba(185,250,115,0.12)' : 'transparent',
                },
              ]}
            >
              <Text variant="caption" color={active ? colors.primary : colors.textSecondary}>
                {ACTIVITY_META[sport].label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button label="Salvar" loading={saving} onPress={save} style={{ marginTop: 24 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sports: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
