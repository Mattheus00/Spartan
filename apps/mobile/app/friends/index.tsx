import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { CURRENT_USER_ID, mockUsers } from '../../src/services/mocks/fixtures';
import { useTheme } from '../../src/providers/ThemeProvider';

type Tab = 'friends' | 'requests' | 'following';

export default function FriendsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const [tab, setTab] = useState<Tab>('friends');
  const [query, setQuery] = useState('');
  const [following, setFollowing] = useState<string[]>([
    'user-lucas',
    'user-ana',
    'user-bruno',
    'user-camila',
  ]);
  const [requests, setRequests] = useState(['user-pedro', 'user-rafael']);

  const people = useMemo(
    () =>
      mockUsers
        .filter((u) => u.id !== CURRENT_USER_ID)
        .filter(
          (u) =>
            !query ||
            u.displayName.toLowerCase().includes(query.toLowerCase()) ||
            u.username.toLowerCase().includes(query.toLowerCase()),
        ),
    [query],
  );

  const list =
    tab === 'requests'
      ? people.filter((u) => requests.includes(u.id))
      : tab === 'following'
        ? people.filter((u) => following.includes(u.id))
        : people.filter((u) => following.includes(u.id));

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
        Comunidade
      </Text>

      <View style={{ marginTop: 16 }}>
        <TextInput
          label="Buscar"
          value={query}
          onChangeText={setQuery}
          placeholder="@usuario"
          autoCapitalize="none"
        />
      </View>

      <View style={{ marginTop: 14, marginBottom: 16 }}>
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Amigos', value: 'friends' },
            { label: 'Solicitações', value: 'requests' },
            { label: 'Seguindo', value: 'following' },
          ]}
        />
      </View>

      <View style={{ gap: 10 }}>
        {list.map((user) => {
          const isFollowing = following.includes(user.id);
          const isRequest = requests.includes(user.id);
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
              <Pressable
                onPress={() => router.push(`/user/${user.id}` as never)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}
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
              </Pressable>
              {tab === 'requests' && isRequest ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Button
                    label="Aceitar"
                    fullWidth={false}
                    onPress={() => {
                      setRequests((prev) => prev.filter((id) => id !== user.id));
                      setFollowing((prev) => [...prev, user.id]);
                    }}
                  />
                </View>
              ) : (
                <Button
                  label={isFollowing ? 'Remover' : 'Seguir'}
                  variant={isFollowing ? 'ghost' : 'secondary'}
                  fullWidth={false}
                  onPress={() =>
                    setFollowing((prev) =>
                      isFollowing
                        ? prev.filter((id) => id !== user.id)
                        : [...prev, user.id],
                    )
                  }
                />
              )}
            </View>
          );
        })}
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
});
