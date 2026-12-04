import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { env } from '../../src/config/env';
import { usersApi } from '../../src/services/api/usersApi';
import type { ApiUser } from '../../src/services/api/types';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';

type Tab = 'friends' | 'requests' | 'following';

type Person = {
  id: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
};

export default function FriendsScreen() {
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const myId = useAuthStore((s) => s.user?.id);
  const followingIds = useAppStore((s) => s.followingIds);
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  const [tab, setTab] = useState<Tab>('friends');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (env.useMocks || !query.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const users = await usersApi.search(query.trim());
        if (cancelled) return;
        setResults(
          users
            .filter((u: ApiUser) => u.id !== myId)
            .map((u) => ({
              id: u.id,
              displayName: u.displayName,
              username: u.username,
              avatarUrl: undefined,
            })),
        );
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const timer = setTimeout(run, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [myId, query]);

  const list = useMemo(() => {
    if (tab === 'following' || tab === 'friends') {
      return results.filter((u) => followingIds.includes(u.id));
    }
    return results;
  }, [followingIds, results, tab]);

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
          onChange={(value) => setTab(value as Tab)}
          options={[
            { value: 'friends', label: 'Amigos' },
            { value: 'requests', label: 'Pedidos' },
            { value: 'following', label: 'Seguindo' },
          ]}
        />
      </View>

      {loading ? (
        <Text variant="bodySmall" color={colors.textMuted}>
          Buscando...
        </Text>
      ) : null}

      {!loading && list.length === 0 ? (
        <Text variant="bodySmall" color={colors.textMuted} style={{ marginTop: 12 }}>
          {query.trim()
            ? 'Nenhum atleta encontrado.'
            : 'Busque por nome ou @usuario para encontrar atletas.'}
        </Text>
      ) : null}

      <View style={{ gap: 10, marginTop: 8 }}>
        {list.map((person) => {
          const following = followingIds.includes(person.id);
          return (
            <View
              key={person.id}
              style={[
                styles.row,
                { borderColor: colors.border, borderRadius: radius.lg },
              ]}
            >
              <Pressable
                style={styles.identity}
                onPress={() => router.push(`/user/${person.id}` as never)}
              >
                <Avatar uri={person.avatarUrl} name={person.displayName} size={44} />
                <View style={{ flex: 1 }}>
                  <Text variant="heading3" style={{ fontSize: 16 }}>
                    {person.displayName}
                  </Text>
                  <Text variant="caption" color={colors.textMuted}>
                    @{person.username}
                  </Text>
                </View>
              </Pressable>
              <Button
                label={following ? 'Seguindo' : 'Seguir'}
                variant={following ? 'secondary' : 'primary'}
                fullWidth={false}
                onPress={() => toggleFollow(person.id)}
                style={{ paddingHorizontal: 14 }}
              />
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    padding: 12,
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
