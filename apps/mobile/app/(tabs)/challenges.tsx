import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Plus } from 'lucide-react-native';
import { ChallengeCard } from '../../src/components/sports/ChallengeCard';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';

type TabKey = 'active' | 'explore' | 'finished';

export default function ChallengesScreen() {
  const router = useRouter();
  const { colors, fonts } = useTheme();
  const challenges = useAppStore((s) => s.challenges) ?? [];
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const [tab, setTab] = useState<TabKey>('active');
  const [inviteCode, setInviteCode] = useState('');

  const filtered = useMemo(() => {
    if (tab === 'active') {
      return challenges.filter(
        (c) => c.status === 'ACTIVE' && joinedChallengeIds.includes(c.id),
      );
    }
    if (tab === 'finished') return challenges.filter((c) => c.status === 'FINISHED');
    return challenges.filter((c) => c.isOfficial || c.visibility === 'PUBLIC');
  }, [challenges, joinedChallengeIds, tab]);

  return (
    <Screen scroll>
      <Animated.View entering={FadeInDown.duration(350)} style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text variant="caption" color={colors.primary} style={{ letterSpacing: 2 }}>
            COMPETIÇÃO
          </Text>
          <Text
            style={{
              fontFamily: fonts.barlowExtraBold,
              fontSize: 34,
              lineHeight: 36,
              textTransform: 'uppercase',
              marginTop: 4,
            }}
          >
            Seus desafios
          </Text>
        </View>
      </Animated.View>

      <View style={{ marginTop: 18, marginBottom: 16 }}>
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Ativos', value: 'active' },
            { label: 'Explorar', value: 'explore' },
            { label: 'Finalizados', value: 'finished' },
          ]}
        />
      </View>

      <Button
        label="Criar desafio"
        leftIcon={<Plus size={18} color="#0C0C0C" />}
        onPress={() => router.push('/challenge/create' as never)}
        style={{ marginBottom: 12 }}
      />

      <View style={{ marginBottom: 18, gap: 10 }}>
        <TextInput
          label="Tenho um código"
          value={inviteCode}
          onChangeText={setInviteCode}
          autoCapitalize="characters"
          placeholder="THE30"
        />
        <Button
          label="Entrar com código"
          variant="secondary"
          onPress={() =>
            router.push(`/join/${encodeURIComponent(inviteCode || 'THE30')}` as never)
          }
        />
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          title="Sua primeira batalha começa aqui."
          description="Crie ou entre em um desafio para competir com amigos."
          actionLabel="Criar desafio"
          onAction={() => router.push('/challenge/create' as never)}
        />
      ) : (
        <View style={{ gap: 16 }}>
          {filtered.map((challenge, index) => (
            <Animated.View
              key={challenge.id}
              entering={FadeInDown.delay(index * 60).duration(350)}
            >
              <ChallengeCard
                challenge={challenge}
                onPress={() =>
                  router.push(`/challenge/${challenge.id}` as never)
                }
              />
            </Animated.View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 4,
  },
});
