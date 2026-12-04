import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/ui/OnboardingProgress';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { mockUsers, CURRENT_USER_ID } from '../../src/services/mocks/fixtures';

export default function FriendsOnboardingScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const [query, setQuery] = useState('');
  const [following, setFollowing] = useState<string[]>([]);

  const suggestions = mockUsers
    .filter((u) => u.id !== CURRENT_USER_ID)
    .filter(
      (u) =>
        !query ||
        u.displayName.toLowerCase().includes(query.toLowerCase()) ||
        u.username.toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, 6);

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <OnboardingProgress step={4} />
      <Text
        style={{
          fontFamily: fonts.barlowExtraBold,
          fontSize: 34,
          lineHeight: 36,
          textTransform: 'uppercase',
          marginTop: 24,
        }}
      >
        Ninguém evolui{'\n'}sozinho.
      </Text>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 10 }}>
        Encontre atletas ou compartilhe um convite. Não pedimos seus contatos automaticamente.
      </Text>

      <View style={{ marginTop: 20 }}>
        <TextInput
          label="Buscar"
          value={query}
          onChangeText={setQuery}
          placeholder="Nome ou @usuario"
          autoCapitalize="none"
        />
      </View>

      <View style={{ marginTop: 18, gap: 10 }}>
        {suggestions.map((user) => {
          const active = following.includes(user.id);
          return (
            <View
              key={user.id}
              style={[
                styles.row,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Avatar uri={user.avatarUrl} name={user.displayName} size={44} />
              <View style={{ flex: 1 }}>
                <Text variant="heading3" style={{ fontSize: 15 }}>
                  {user.displayName}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  @{user.username}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  setFollowing((prev) =>
                    active ? prev.filter((id) => id !== user.id) : [...prev, user.id],
                  )
                }
                style={[
                  styles.follow,
                  {
                    backgroundColor: active ? colors.surfaceElevated : colors.primary,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={active ? colors.textPrimary : '#0C0C0C'}
                  style={{ fontWeight: '600' }}
                >
                  {active ? 'Seguindo' : 'Seguir'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        <Button
          label="Compartilhar convite"
          variant="secondary"
          leftIcon={<Share2 size={16} color={colors.textPrimary} />}
          onPress={() => undefined}
        />
        <Button label="Continuar" onPress={() => router.push('/(onboarding)/permissions')} />
        <Button
          label="Pular etapa"
          variant="ghost"
          onPress={() => router.push('/(onboarding)/permissions')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  follow: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
