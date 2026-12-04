import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { setStringAsync } from 'expo-clipboard';
import { ArrowLeft } from 'lucide-react-native';
import { MedalArt, MedalCard } from '../../src/components/sports/MedalCard';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen } from '../../src/components/ui/Screen';
import { SegmentedControl } from '../../src/components/ui/SegmentedControl';
import { Text } from '../../src/components/ui/Text';
import { MEDAL_CATEGORIES, RARITY_LABELS } from '../../src/constants/achievements';
import { useMedals } from '../../src/hooks/useMedals';
import { useTheme } from '../../src/providers/ThemeProvider';
import { formatMedalProgress, type Medal } from '../../src/utils/achievements';

type Filter = 'all' | 'unlocked' | 'locked';

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });

export default function AchievementsScreen() {
  const router = useRouter();
  const { medal: initialMedal } = useLocalSearchParams<{ medal?: string }>();
  const { colors, fonts, radius } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const medals = useMedals();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedCode, setSelectedCode] = useState(initialMedal);

  const selected = medals.find((medal) => medal.code === selectedCode);
  const unlocked = medals.filter((medal) => medal.unlocked).length;
  const filtered = filter === 'all' ? medals : medals.filter((medal) => medal.unlocked === (filter === 'unlocked'));
  const available = width / Math.max(fontScale, 1);
  const columns = available >= 840 ? 4 : available >= 590 ? 3 : available >= 300 ? 2 : 1;

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']} contentStyle={styles.content}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/profile');
        }}
        style={styles.back}
      >
        <ArrowLeft size={18} color={colors.textSecondary} />
        <Text variant="bodySmall" color={colors.textSecondary}>Voltar</Text>
      </Pressable>

      <Text role="heading" style={[styles.title, { fontFamily: fonts.barlowExtraBold }]}>Medalhas</Text>
      <View style={[styles.summary, {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.xl,
      }]}>
        <View style={styles.summaryRow}>
          <Text variant="heading3">Conquistadas</Text>
          <Text
            variant="metric"
            color={colors.primary}
            accessibilityLabel={unlocked + ' de ' + medals.length + ' medalhas conquistadas'}
          >
            {unlocked} de {medals.length}
          </Text>
        </View>
        <ProgressBar progress={unlocked / medals.length} height={5} />
      </View>

      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { label: 'Todas', value: 'all' },
          { label: 'Conquistadas', value: 'unlocked' },
          { label: 'A conquistar', value: 'locked' },
        ]}
      />

      {filtered.length ? MEDAL_CATEGORIES.map((category) => {
        const group = filtered.filter((medal) => medal.category === category);
        if (!group.length) return null;

        return (
          <View key={category} style={styles.section}>
            <Text role="heading" variant="heading2">{category}</Text>
            <View style={styles.grid}>
              {group.map((medal) => (
                <View key={medal.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
                  <MedalCard medal={medal} onPress={() => setSelectedCode(medal.code)} />
                </View>
              ))}
            </View>
          </View>
        );
      }) : (
        <EmptyState
          title={filter === 'unlocked' ? 'Nenhuma medalha conquistada' : 'Coleção completa'}
          description={filter === 'unlocked' ? 'Seu primeiro treino já vale uma medalha.' : undefined}
        />
      )}

      {selected && (
        <MedalDetails key={selected.id} medal={selected} onClose={() => setSelectedCode(undefined)} />
      )}
    </Screen>
  );
}

function MedalDetails({ medal, onClose }: { medal: Medal; onClose: () => void }) {
  const { colors, radius } = useTheme();
  const [shareMessage, setShareMessage] = useState('');
  const web = Platform.OS === 'web';
  const date = medal.unlockedAt ? new Date(medal.unlockedAt) : undefined;

  const shareMedal = async () => {
    const message = 'Conquistei a medalha “' + medal.name + '” no Spartan. Built by discipline.';
    try {
      if (web) {
        const copied = await setStringAsync(message);
        setShareMessage(copied ? 'Mensagem copiada.' : 'Não foi possível copiar a mensagem.');
      } else {
        await Share.share({ message });
      }
    } catch {
      setShareMessage('Não foi possível compartilhar a medalha.');
    }
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <ScrollView contentContainerStyle={styles.modalScroll}>
          <View
            accessibilityViewIsModal
            style={[styles.detail, { backgroundColor: colors.surface, borderColor: colors.borderStrong, borderRadius: radius.xl }]}
          >
            <MedalArt medal={medal} size={136} />
            <Text role="heading" variant="heading2" align="center">{medal.name}</Text>
            <Text variant="caption" color={colors.textSecondary} align="center">
              {RARITY_LABELS[medal.rarity]} · {medal.category}
            </Text>
            <Text variant="bodySmall" align="center">{medal.description}</Text>
            {medal.unlocked ? (
              <>
                <Text variant="bodySmall" color={colors.primary} align="center">
                  {date && Number.isFinite(date.getTime()) ? 'Conquistada em ' + dateFormat.format(date) : 'Conquistada'}
                </Text>
                <Button label={web ? 'Copiar mensagem' : 'Compartilhar medalha'} onPress={shareMedal} />
                {!!shareMessage && (
                  <Text variant="caption" accessibilityLiveRegion="polite" align="center">{shareMessage}</Text>
                )}
              </>
            ) : (
              <View style={styles.detailProgress}>
                <Text variant="bodySmall" color={colors.textSecondary} align="center">
                  {formatMedalProgress(medal)}
                </Text>
                <ProgressBar progress={medal.progress / medal.target} height={5} />
              </View>
            )}
            <Button label="Fechar" variant="ghost" onPress={onClose} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingTop: 10,
    gap: 16,
  },
  back: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    minHeight: 44,
    gap: 8,
  },
  title: {
    fontSize: 44,
    lineHeight: 46,
    textTransform: 'uppercase',
  },
  summary: {
    gap: 12,
    borderWidth: 1,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  section: {
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  cell: {
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
  overlay: {
    flex: 1,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  detail: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    padding: 20,
  },
  detailProgress: {
    width: '100%',
    gap: 8,
  },
});

